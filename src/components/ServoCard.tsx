type ServoCardProps = {
  title: string
  onLeft: () => void
  onRight: () => void
  disabled: boolean
}

export default function ServoCard({ title, onLeft, onRight, disabled }: ServoCardProps) {
  return (
    <div className="servo-card">
      <h3>{title}</h3>
      <div className="servo-card-buttons">
        <button onClick={onLeft} disabled={disabled} title={`Girar 15° izquierda ${title}`}>15º Izquierda</button>
        <button onClick={onRight} disabled={disabled} title={`Girar 15° derecha ${title}`}>15º Derecha</button>
      </div>
    </div>
  )
}
