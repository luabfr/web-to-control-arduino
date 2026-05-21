type HeaderProps = {
  portInfo: {
    port: string
    baudRate: string
  }
  connected: boolean
}

export default function Header({ portInfo, connected }: HeaderProps) {
  return (
    <header>
      <div className="header-top">
        <div>
          <h1>Control Arduino</h1>
          <p>Puerto: {portInfo.port} · Baud: {portInfo.baudRate} · {connected ? 'Conectado' : 'Desconectado'}</p>
        </div>
      </div>
    </header>
  )
}
