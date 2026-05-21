import type { RefObject } from 'react'

type LogPanelProps = {
  logSent: string[]
  logReceived: string[]
  logSentRef: RefObject<HTMLDivElement | null>
  logReceivedRef: RefObject<HTMLDivElement | null>
}

export default function LogPanel({ logSent, logReceived, logSentRef, logReceivedRef }: LogPanelProps) {
  return (
    <section className="log-panel">
      <h2>Registro de Eventos</h2>
      <div className="logs-container">
        <div className="log-column">
          <h3>Mensajes Enviados</h3>
          <div ref={logSentRef} className="log-box">
            {logSent.length === 0 ? <p>Sin mensajes</p> : null}
            {[...logSent].slice().reverse().map((item, index) => (
              <div key={index} className="log-entry sent">{item}</div>
            ))}
          </div>
        </div>
        <div className="log-column">
          <h3>Mensajes Recibidos</h3>
          <div ref={logReceivedRef} className="log-box">
            {logReceived.length === 0 ? <p>Sin mensajes</p> : null}
            {[...logReceived].slice().reverse().map((item, index) => (
              <div key={index} className="log-entry received">{item}</div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
