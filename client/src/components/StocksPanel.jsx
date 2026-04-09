import { formatMoney } from '../lib/format.js'

export default function StocksPanel({
  ticker,
  setTicker,
  lookback,
  setLookback,
  stockLoading,
  stockError,
  prediction,
  onPredict,
}) {
  const cur = prediction?.currency

  return (
    <section className="card" aria-labelledby="stock-heading">
      <div className="card__head">
        <h2 id="stock-heading" className="card__title">
          Stock outlook
        </h2>
        <p className="card__desc">
          Linear model on recent adjusted closes (Yahoo Finance). Educational
          only — not investment advice.
        </p>
      </div>

      <form className="stock-form" onSubmit={onPredict}>
        <label className="field field--compact">
          <span className="field__label">Symbol</span>
          <input
            className="input"
            type="text"
            value={ticker}
            onChange={(e) => setTicker(e.target.value)}
            placeholder="AAPL"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck="false"
            aria-label="Stock ticker symbol"
          />
        </label>
        <label className="field field--compact">
          <span className="field__label">Lookback (days)</span>
          <input
            className="input input--num"
            type="number"
            min={20}
            max={120}
            value={lookback}
            onChange={(e) => setLookback(Number(e.target.value))}
            aria-label="Trading days in the model"
          />
        </label>
        <button
          className="btn btn--accent"
          type="submit"
          disabled={stockLoading}
        >
          {stockLoading ? (
            <>
              <span className="btn__spinner" aria-hidden="true" />
              Running
            </>
          ) : (
            'Run model'
          )}
        </button>
      </form>

      {stockError && (
        <div className="banner banner--error" role="alert">
          {stockError}
        </div>
      )}

      {prediction && (
        <>
          <dl className="metric-grid">
            <div className="metric">
              <dt className="metric__label">Last close</dt>
              <dd className="metric__value">
                {formatMoney(prediction.lastClose, cur)}
                <span className="metric__sub">{prediction.lastDate}</span>
              </dd>
            </div>
            <div className="metric metric--highlight">
              <dt className="metric__label">Modeled next close</dt>
              <dd className="metric__value">
                {formatMoney(prediction.predictedNextClose, cur)}
              </dd>
            </div>
            <div className="metric">
              <dt className="metric__label">R² (fit)</dt>
              <dd className="metric__value mono">
                {prediction.rSquared.toFixed(3)}
              </dd>
            </div>
            <div className="metric">
              <dt className="metric__label">Sample size</dt>
              <dd className="metric__value">
                {prediction.tradingDays}{' '}
                <span className="metric__sub">trading days</span>
              </dd>
            </div>
          </dl>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col" className="num">
                    Close (adj.)
                  </th>
                </tr>
              </thead>
              <tbody>
                {prediction.recent.map((row) => (
                  <tr key={row.date}>
                    <td>{row.date}</td>
                    <td className="num">{formatMoney(row.close, cur)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="fineprint">{prediction.disclaimer}</p>
        </>
      )}
    </section>
  )
}
