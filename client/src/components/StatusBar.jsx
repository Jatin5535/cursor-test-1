export default function StatusBar({ health, loading }) {
  if (loading && !health) {
    return (
      <div className="status-bar" aria-live="polite">
        <div className="status-bar__inner">
          <span className="skeleton skeleton--pill" />
          <span className="skeleton skeleton--pill" />
        </div>
      </div>
    )
  }

  if (!health) return null

  const mongoOk = health.mongo === 'connected'

  return (
    <div className="status-bar" aria-label="Service status">
      <div className="status-bar__inner">
        <span className="pill pill--neutral">
          <span className="pill__dot" data-on="true" aria-hidden="true" />
          API · {health.env === 'production' ? 'production' : 'development'}
        </span>
        <span className={`pill ${mongoOk ? 'pill--ok' : 'pill--warn'}`}>
          <span
            className="pill__dot"
            data-on={mongoOk}
            aria-hidden="true"
          />
          MongoDB · {health.mongo}
        </span>
      </div>
    </div>
  )
}
