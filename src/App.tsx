import { useEffect, useState, useRef } from 'react'
import io from 'socket.io-client'
import axios from 'axios'

import type { Template } from './data/templates'
import Header from './components/Header'
import PortConfig from './components/PortConfig'
import ControlPanel from './components/ControlPanel'
import LogPanel from './components/LogPanel'
import ArduinoSketchModal from './components/ArduinoSketchModal'
import templates from './data/templates'

const socket = io('http://localhost:3001')

function App() {
  const [connected, setConnected] = useState<boolean>(false)
  const [portInfo, setPortInfo] = useState<{ port: string; baudRate: string }>({ port: '', baudRate: '' })
  const [selectedPort, setSelectedPort] = useState<string>('')
  const [availablePorts, setAvailablePorts] = useState<{ path: string; manufacturer?: string }[]>([])
  const [portMessage, setPortMessage] = useState<string>('')
  const [message, setMessage] = useState<string>('')
  const [logSent, setLogSent] = useState<string[]>([])
  const [logReceived, setLogReceived] = useState<string[]>([])
  const [showSketchModal, setShowSketchModal] = useState<boolean>(false)
  const [copyFeedback, setCopyFeedback] = useState<boolean>(false)
  const [selectedTemplate, setSelectedTemplate] = useState<string>('serial')

  const activeTemplate: Template = templates.find(template => template.id === selectedTemplate) || templates[0]
  const actions = activeTemplate.actions

  useEffect(() => {
    socket.on('status', (data: any) => {
      setConnected(data.connected)
      setPortInfo({ port: data.port, baudRate: data.baudRate })
      setSelectedPort(prev => prev || data.port)
    })

    socket.on('serial-data', (data: string) => {
      setLogReceived(prev => [...prev, data])
    })

    return () => {
      socket.off('status')
      socket.off('serial-data')
    }
  }, [])

  const fetchPorts = async () => {
    try {
      const response = await axios.get('http://localhost:3001/ports')
      setAvailablePorts(response.data)
      if (!selectedPort && response.data.length > 0) {
        setSelectedPort(response.data[0].path)
      }
    } catch (error: any) {
      console.error('Error fetching serial ports:', error)
    }
  }

  useEffect(() => {
    fetchPorts()
  }, [])

  const applyPort = async () => {
    if (!selectedPort) return

    try {
      await axios.post('http://localhost:3001/port', { port: selectedPort })
      setPortMessage(`Puerto cambiado a ${selectedPort}`)
      setLogSent(prev => [...prev, `Puerto cambiado a ${selectedPort}`])
      await fetchPorts()
    } catch (error: any) {
      const errorText = error.response?.data?.error || error.message
      setPortMessage(`Error: ${errorText}`)
      setLogSent(prev => [...prev, `Error cambiando puerto: ${errorText}`])
    }
  }

  const logSentRef = useRef<HTMLDivElement | null>(null)
  const logReceivedRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (logSentRef.current) {
      logSentRef.current.scrollTop = 0
    }
  }, [logSent])

  useEffect(() => {
    if (logReceivedRef.current) {
      logReceivedRef.current.scrollTop = 0
    }
  }, [logReceived])

  const sendMessage = async (msg: string) => {
    if (!msg) return
    try {
      await axios.post('http://localhost:3001/send', { message: msg })
      setLogSent(prev => [...prev, msg])
    } catch (error: any) {
      setLogSent(prev => [...prev, `Error: ${error.response?.data?.error || error.message}`])
    }
  }

  const sendAction = (action: string) => {
    sendMessage(action)
  }

  const handleSendClick = () => {
    sendMessage(message)
    setMessage('')
  }

  const sketchCode = activeTemplate.code

  const copySketchCode = async () => {
    try {
      await navigator.clipboard.writeText(sketchCode)
      setCopyFeedback(true)
      setTimeout(() => setCopyFeedback(false), 2000)
    } catch (err: any) {
      console.error('Error copying to clipboard:', err)
    }
  }

  // Modal is rendered via component

  return (
    <div className="app-container">
      <ArduinoSketchModal showSketchModal={showSketchModal} setShowSketchModal={setShowSketchModal} sketchCode={sketchCode} activeTemplate={activeTemplate} copySketchCode={copySketchCode} copyFeedback={copyFeedback} />

      <main className="main-layout">
        <div className="page-top-row">
          <Header portInfo={portInfo} connected={connected} />
          <PortConfig selectedPort={selectedPort} setSelectedPort={setSelectedPort} availablePorts={availablePorts} applyPort={applyPort} fetchPorts={fetchPorts} portMessage={portMessage} portInfo={portInfo} />
        </div>

        <div className="commands-and-logs">
          <ControlPanel
            templates={templates}
            selectedTemplate={selectedTemplate}
            setSelectedTemplate={setSelectedTemplate}
            activeTemplate={activeTemplate}
            sendAction={sendAction}
            connected={connected}
            setShowSketchModal={setShowSketchModal}
          />

          <LogPanel logSent={logSent} logReceived={logReceived} logSentRef={logSentRef} logReceivedRef={logReceivedRef} />
        </div>
      </main>
    </div>
  )
}

export default App
