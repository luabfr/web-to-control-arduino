import type { Template } from '../data/templates'
import ServoCard from './ServoCard'

type ControlPanelProps = {
  templates: Template[]
  selectedTemplate: string
  setSelectedTemplate: (templateId: string) => void
  activeTemplate: Template
  sendAction: (action: string) => void
  connected: boolean
  setShowSketchModal: (value: boolean) => void
}

export default function ControlPanel({
  templates,
  selectedTemplate,
  setSelectedTemplate,
  activeTemplate,
  sendAction,
  connected,
  setShowSketchModal
}: ControlPanelProps) {
  const actions = activeTemplate.actions || []

  return (
    <section className="control-panel">
      <h2>Comandos Rápidos</h2>
      <div className="template-select-row">
        <label htmlFor="template-select">Proyecto:</label>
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

      <div className="template-action-row">
        <span>Código de Arduino</span>
        <button className="sketch-button" onClick={() => setShowSketchModal(true)}>📄 Ver Sketch</button>
      </div>

      <p className="template-description">{activeTemplate.description}</p>

      {activeTemplate.id === 'servos' ? (
        <div className="servo-cards">
          <ServoCard title="SERVO A" onLeft={() => sendAction('S1_LEFT')} onRight={() => sendAction('S1_RIGHT')} disabled={!connected} />
          <ServoCard title="SERVO B" onLeft={() => sendAction('S2_LEFT')} onRight={() => sendAction('S2_RIGHT')} disabled={!connected} />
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
  )
}
