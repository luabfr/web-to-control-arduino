type SerialPort = {
  path: string
  manufacturer?: string
}

type PortConfigProps = {
  selectedPort: string
  setSelectedPort: (port: string) => void
  availablePorts: SerialPort[]
  applyPort: () => Promise<void>
  fetchPorts: () => Promise<void>
  portMessage: string
  portInfo: {
    port: string
    baudRate: string
  }
}

export default function PortConfig({
  selectedPort,
  setSelectedPort,
  availablePorts,
  applyPort,
  fetchPorts,
  portMessage,
  portInfo
}: PortConfigProps) {
  return (
    <section className="port-config">
      <h2>Configuración de Puerto</h2>
      <div className="port-config-grid">
        <div className="port-col">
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
          <div className="port-col-actions">
            <button onClick={applyPort} disabled={!selectedPort || selectedPort === portInfo.port}>
              Cambiar puerto
            </button>
          </div>
        </div>

        <div className="port-col">
          <input
            type="text"
            value={selectedPort}
            onChange={e => setSelectedPort(e.target.value)}
            placeholder="Ej: COM4"
          />
          <div className="port-col-actions">
            <button onClick={fetchPorts} type="button">
              Actualizar puertos
            </button>
          </div>
        </div>
      </div>
      {portMessage && <p className="port-message">{portMessage}</p>}
    </section>
  )
}
