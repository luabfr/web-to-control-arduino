import express from 'express'
import http from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import { SerialPort } from 'serialport'
import { ReadlineParser } from '@serialport/parser-readline'

const app = express()
const server = http.createServer(app)
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
})

app.use(cors())
app.use(express.json())

let port
let parser
let isOpen = false
let selectedPort = process.env.SERIAL_PORT || 'COM4'
const baudRate = Number(process.env.SERIAL_BAUD || '9600')

const emitStatus = () => {
  io.emit('status', { connected: isOpen, port: selectedPort, baudRate })
}

const closePort = async () => {
  if (!port || !port.isOpen) return
  return new Promise((resolve, reject) => {
    port.close(err => {
      if (err) return reject(err)
      isOpen = false
      port = null
      parser = null
      resolve()
    })
  })
}

const openPort = async () => {
  if (isOpen) return
  if (!selectedPort) {
    emitStatus()
    return
  }
  try {
    port = new SerialPort({ path: selectedPort, baudRate, autoOpen: false })
    parser = port.pipe(new ReadlineParser({ delimiter: '\r\n' }))

    port.open(err => {
      if (err) {
        console.error('Error opening serial port:', err.message)
        isOpen = false
        emitStatus()
        return
      }
      isOpen = true
      console.log(`Serial connection open on ${selectedPort} @ ${baudRate}`)
      emitStatus()
    })

    parser.on('data', data => {
      console.log('Arduino:', data)
      io.emit('serial-data', data)
    })

    port.on('error', err => {
      console.error('Serial port error:', err.message)
      isOpen = false
      emitStatus()
    })

    port.on('close', () => {
      console.log('Serial port closed')
      isOpen = false
      emitStatus()
    })
  } catch (err) {
    console.error('Failed to initialize serial port:', err)
    emitStatus()
  }
}

const setSerialPort = async (newPort) => {
  if (!newPort || newPort === selectedPort) {
    return
  }

  try {
    if (isOpen) {
      await closePort()
    }
    selectedPort = newPort
    await openPort()
  } catch (err) {
    console.error('Error switching serial port:', err)
    emitStatus()
    throw err
  }
}

app.get('/ports', async (req, res) => {
  try {
    const ports = await SerialPort.list()
    const formatted = ports.map(portInfo => ({
      path: portInfo.path,
      manufacturer: portInfo.manufacturer || '',
      friendlyName: portInfo.friendlyName || portInfo.path
    }))
    res.json(formatted)
  } catch (err) {
    console.error('Failed to list serial ports:', err)
    res.status(500).json({ error: 'Error enumerating serial ports' })
  }
})

app.post('/port', async (req, res) => {
  const { port: newPort } = req.body
  if (!newPort) {
    return res.status(400).json({ error: 'Puerto serial requerido' })
  }

  try {
    await setSerialPort(newPort)
    res.json({ status: 'ok', port: selectedPort })
  } catch (err) {
    res.status(500).json({ error: err.message || 'Error cambiando puerto serial' })
  }
})

app.post('/send', (req, res) => {
  if (!isOpen || !port) {
    return res.status(500).json({ error: 'Puerto serial no conectado' })
  }

  const { message } = req.body
  port.write(`${message}\n`, err => {
    if (err) {
      console.error('Error sending message:', err.message)
      return res.status(500).json({ error: err.message })
    }
    res.json({ status: 'ok', message })
  })
})

app.get('/status', (req, res) => {
  res.json({ connected: isOpen, port: selectedPort, baudRate })
})

io.on('connection', socket => {
  console.log('Frontend conectado:', socket.id)
  socket.emit('status', { connected: isOpen, port: selectedPort, baudRate })
})

server.listen(3001, async () => {
  console.log('API server running on http://localhost:3001')
  await openPort()
})
