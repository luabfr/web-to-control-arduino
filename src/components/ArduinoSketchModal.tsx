import type { Template } from '../data/templates'

type ArduinoSketchModalProps = {
  showSketchModal: boolean
  setShowSketchModal: (value: boolean) => void
  sketchCode: string
  activeTemplate: Template
  copySketchCode: () => Promise<void>
  copyFeedback: boolean
}

export default function ArduinoSketchModal({ showSketchModal, setShowSketchModal, sketchCode, activeTemplate, copySketchCode, copyFeedback }: ArduinoSketchModalProps) {
  return (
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
}
