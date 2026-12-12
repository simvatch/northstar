// Segmented progress bar: done segments fill in one after another
export function ProgressSegments({ done, total, className = '' }) {
  return (
    <span className={`steps-bar ${className}`} role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={total}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className="steps-bar-seg">
          {i < done && <span className="steps-bar-fill bar-fill" style={{ '--fill-index': i }} />}
        </span>
      ))}
    </span>
  )
}
