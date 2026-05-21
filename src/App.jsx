import { useEffect, useState, useRef } from 'react'
import io from 'socket.io-client'
import axios from 'axios'

const socket = io('http://localhost:3001')

function App() {
  const [connected, setConnected] = useState(false)
  const [portInfo, setPortInfo] = useState({ port: '', baudRate: '' })
  const [selectedPort, setSelectedPort] = useState('')
  const [availablePorts, setAvailablePorts] = useState([])
  const [portMessage, setPortMessage] = useState('')
  const [message, setMessage] = useState('')
  const [logSent, setLogSent] = useState([])
  const [logReceived, setLogReceived] = useState([])
  const [showSketchModal, setShowSketchModal] = useState(false)
  const [copyFeedback, setCopyFeedback] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState('serial')

  const templates = [
    {
      id: 'serial',
      name: 'Serial Arduino Uno',
      description: 'Sketch simple para testear comunicación serial con Arduino Uno',
      actions: ['LED_ON', 'LED_OFF', 'STATUS', 'HELP', 'PING'],
      instructions: 'Copia este código en el Arduino IDE y cárgalo en tu Arduino Uno a 9600 baud.',
      code: `// Sketch simple para testear comunicación serial con Arduino Uno
// Velocidad: 9600 baud
// Pin LED: 13 (LED integrado)

#define LED_PIN 13
#define BAUD_RATE 9600

String inputData = "";
boolean dataAvailable = false;

void setup() {
  // Inicializa la comunicación serial a 9600 baud
  Serial.begin(BAUD_RATE);
  
  // Configura el pin del LED como salida
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);
  
  // Mensaje de bienvenida
  Serial.println("Arduino Uno Listo - Esperando comandos");
}

void loop() {
  // Lee datos del puerto serial
  if (Serial.available()) {
    char incomingChar = Serial.read();
    
    // Si recibe un salto de línea, procesa el comando
    if (incomingChar == '\\n') {
      dataAvailable = true;
    } else if (incomingChar != '\\r') {  // Ignora retornos de carro
      inputData += incomingChar;
    }
  }
  
  // Procesa el comando recibido
  if (dataAvailable) {
    processCommand(inputData);
    inputData = "";
    dataAvailable = false;
  }
}

void processCommand(String command) {
  // Convierte el comando a mayúsculas para comparación
  command.toUpperCase();
  command.trim();
  
  // Comandos soportados
  if (command == "LED_ON") {
    digitalWrite(LED_PIN, HIGH);
    Serial.println("OK:LED encendido");
  }
  else if (command == "LED_OFF") {
    digitalWrite(LED_PIN, LOW);
    Serial.println("OK:LED apagado");
  }
  else if (command == "STATUS") {
    int ledStatus = digitalRead(LED_PIN);
    String status = (ledStatus == HIGH) ? "ON" : "OFF";
    Serial.println("LED:" + status);
  }
  else if (command == "HELP") {
    Serial.println("Comandos disponibles:");
    Serial.println("- LED_ON");
    Serial.println("- LED_OFF");
    Serial.println("- STATUS");
    Serial.println("- HELP");
  }
  else if (command == "PING") {
    Serial.println("PONG");
  }
  else if (command.length() > 0) {
    // Echo del comando si no se reconoce
    Serial.println("ECHO:" + command);
  }
}`
    },
    {
      id: 'servos',
      name: 'Control de 2 Servos',
      description: 'Controla dos servomotores con 4 comandos: 15° izquierda/derecha para cada servo.',
      actions: ['S1_LEFT', 'S1_RIGHT', 'S2_LEFT', 'S2_RIGHT'],
      instructions: 'Copia este código en el Arduino IDE y conecta los servos a los pines 9 y 10.',
      code: `#include <Servo.h>

#define BAUD_RATE 9600
#define SERVO1_PIN 9
#define SERVO2_PIN 10
#define MOVE_ANGLE 15

Servo servo1;
Servo servo2;
int angle1 = 90;
int angle2 = 90;

void setup() {
  Serial.begin(BAUD_RATE);
  servo1.attach(SERVO1_PIN);
  servo2.attach(SERVO2_PIN);
  servo1.write(angle1);
  servo2.write(angle2);
  Serial.println("Arduino Uno Listo - Control servo");
}

void loop() {
  if (Serial.available()) {
    String command = Serial.readStringUntil('\n');
    command.trim();
    command.toUpperCase();

    if (command == "S1_LEFT") {
      angle1 = max(0, angle1 - MOVE_ANGLE);
      servo1.write(angle1);
      Serial.println("SERVO1:" + String(angle1));
    } else if (command == "S1_RIGHT") {
      angle1 = min(180, angle1 + MOVE_ANGLE);
      servo1.write(angle1);
      Serial.println("SERVO1:" + String(angle1));
    } else if (command == "S2_LEFT") {
      angle2 = max(0, angle2 - MOVE_ANGLE);
      servo2.write(angle2);
      Serial.println("SERVO2:" + String(angle2));
    } else if (command == "S2_RIGHT") {
      angle2 = min(180, angle2 + MOVE_ANGLE);
      servo2.write(angle2);
      Serial.println("SERVO2:" + String(angle2));
    } else if (command == "HELP") {
      Serial.println("Comandos disponibles: S1_LEFT, S1_RIGHT, S2_LEFT, S2_RIGHT, HELP");
    } else {
      Serial.println("ECHO:" + command);
    }
  }
}`
    }
  ]

  const activeTemplate = templates.find(template => template.id === selectedTemplate) || templates[0]
  const actions = activeTemplate.actions

  useEffect(() => {
    socket.on('status', data => {
      setConnected(data.connected)
      setPortInfo({ port: data.port, baudRate: data.baudRate })
      setSelectedPort(prev => prev || data.port)
    })

    socket.on('serial-data', data => {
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
    } catch (error) {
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
    } catch (error) {
      const errorText = error.response?.data?.error || error.message
      setPortMessage(`Error: ${errorText}`)
      setLogSent(prev => [...prev, `Error cambiando puerto: ${errorText}`])
    }
  }

  const logSentRef = useRef(null)
  const logReceivedRef = useRef(null)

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

  const sendMessage = async (msg) => {
    if (!msg) return
    try {
      await axios.post('http://localhost:3001/send', { message: msg })
      setLogSent(prev => [...prev, msg])
    } catch (error) {
      setLogSent(prev => [...prev, `Error: ${error.response?.data?.error || error.message}`])
    }
  }

  const sendAction = (action) => {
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
    } catch (err) {
      console.error('Error copying to clipboard:', err)
    }
  }

  const ArduinoSketchModal = () => (
    <div className={`modal-overlay ${showSketchModal ? 'active' : ''}`} onClick={() => setShowSketchModal(false)}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Código Arduino Sketch — {activeTemplate.name}</h2>
          <button className="modal-close" onClick={() => setShowSketchModal(false)}>×</button>
        </div>
        <div className="modal-body">
          <pre><code>{sketchCode}</code></pre>
        </div>
        <div className="modal-footer">
          <p className="modal-instructions">{activeTemplate.instructions}</p>
          <div className="modal-footer-buttons">
            <button onClick={copySketchCode} className={`modal-copy-button ${copyFeedback ? 'copied' : ''}`}>
              {copyFeedback ? '✓ Copiado' : '📋 Copiar código'}
            </button>
            <button onClick={() => setShowSketchModal(false)} className="modal-action-button">Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="app-container">
      <header>
        <div className="header-top">
          <div>
            <h1>Control Arduino</h1>
            <p>Puerto: {portInfo.port} · Baud: {portInfo.baudRate} · {connected ? 'Conectado' : 'Desconectado'}</p>
          </div>
          <button className="sketch-button" onClick={() => setShowSketchModal(true)}>📄 Ver Sketch</button>
        </div>
      </header>

      <ArduinoSketchModal />

      <main className="main-layout">
        <section className="port-config">
          <h2>Configuración de Puerto</h2>
          <div className="port-config-row">
            <select
              value={selectedPort}
              onChange={e => setSelectedPort(e.target.value)}
            >
              <option value="">Selecciona un puerto</option>
              {availablePorts.map(port => (
                <option key={port.path} value={port.path}>
                  {port.path}{port.manufacturer ? ` (${port.manufacturer})` : ''}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={selectedPort}
              onChange={e => setSelectedPort(e.target.value)}
              placeholder="Ej: COM4"
            />
          </div>
          <div className="port-config-actions">
            <button onClick={applyPort} disabled={!selectedPort || selectedPort === portInfo.port}>
              Cambiar puerto
            </button>
            <button onClick={fetchPorts} type="button">
              Actualizar puertos
            </button>
          </div>
          {portMessage && <p className="port-message">{portMessage}</p>}
        </section>

        <div className="commands-and-logs">
          <section className="control-panel">
            <h2>Comandos Rápidos</h2>
            <div className="template-select-row">
              <label htmlFor="template-select">Template:</label>
              <select
                id="template-select"
                value={selectedTemplate}
                onChange={e => setSelectedTemplate(e.target.value)}
              >
                {templates.map(template => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </select>
            </div>
            <p className="template-description">{activeTemplate.description}</p>
            {activeTemplate.id === 'servos' ? (
              <div className="servo-cards">
                <div className="servo-card">
                  <h3>SERVO A</h3>
                  <div className="servo-card-buttons">
                    <button onClick={() => sendAction('S1_LEFT')} disabled={!connected} title="Girar 15° izquierda Servo A">&lt;- Girar</button>
                    <button onClick={() => sendAction('S1_RIGHT')} disabled={!connected} title="Girar 15° derecha Servo A">Girar -&gt;</button>
                  </div>
                </div>
                <div className="servo-card">
                  <h3>SERVO B</h3>
                  <div className="servo-card-buttons">
                    <button onClick={() => sendAction('S2_LEFT')} disabled={!connected} title="Girar 15° izquierda Servo B">&lt;- Girar</button>
                    <button onClick={() => sendAction('S2_RIGHT')} disabled={!connected} title="Girar 15° derecha Servo B">Girar -&gt;</button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="action-buttons">
                {actions.map(act => (
                  <button
                    key={act}
                    onClick={() => sendAction(act)}
                    disabled={!connected}
                    title={`Enviar ${act}`}
                  >
                    {act}
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="log-panel">
            <h2>Registro</h2>
            <div className="logs-container">
              <div className="log-column">
                <h3>Enviados</h3>
                <div ref={logSentRef} className="log-box">
                  {logSent.length === 0 ? <p>Sin mensajes</p> : null}
                  {[...logSent].slice().reverse().map((item, index) => (
                    <div key={index} className="log-entry sent">{item}</div>
                  ))}
                </div>
              </div>
              <div className="log-column">
                <h3>Recibidos</h3>
                <div ref={logReceivedRef} className="log-box">
                  {logReceived.length === 0 ? <p>Sin mensajes</p> : null}
                  {[...logReceived].slice().reverse().map((item, index) => (
                    <div key={index} className="log-entry received">{item}</div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

export default App
