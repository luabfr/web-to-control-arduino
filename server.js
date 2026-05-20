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
const selectedPort = process.env.SERIAL_PORT || 'COM4'
const baudRate = Number(process.env.SERIAL_BAUD || '9600')

const emitStatus = () => {
  io.emit('status', { connected: isOpen, port: selectedPort, baudRate })
}

const openPort = async () => {
  if (isOpen) return
  try {
    port = new SerialPort({ path: selectedPort, baudRate, autoOpen: false })
    parser = port.pipe(new ReadlineParser({ delimiter: '\r\n' }))

    port.open(err => {
      if (err) {
        console.error('Error opening serial port:', err.message)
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
