import { useCallback, useEffect, useState } from 'react'
import Header from './components/Header.jsx'
import StatusBar from './components/StatusBar.jsx'
import StocksPanel from './components/StocksPanel.jsx'
import ItemsPanel from './components/ItemsPanel.jsx'
import './App.css'

export default function App() {
  const [health, setHealth] = useState(null)
  const [items, setItems] = useState([])
  const [name, setName] = useState('')
  const [bootLoading, setBootLoading] = useState(true)
  const [bootError, setBootError] = useState(null)
  const [itemsLoading, setItemsLoading] = useState(true)
  const [itemsError, setItemsError] = useState(null)

  const [ticker, setTicker] = useState('AAPL')
  const [lookback, setLookback] = useState(60)
  const [stockLoading, setStockLoading] = useState(false)
  const [stockError, setStockError] = useState(null)
  const [prediction, setPrediction] = useState(null)

  const load = useCallback(async () => {
    setBootError(null)
    setItemsError(null)
    try {
      const hRes = await fetch('/api/health')
      if (!hRes.ok) throw new Error('Service unavailable')
      setHealth(await hRes.json())
    } catch (e) {
      setHealth(null)
      setBootError(e.message || 'Could not reach API')
      setBootLoading(false)
      setItemsLoading(false)
      return
    }

    setBootLoading(false)

    try {
      const iRes = await fetch('/api/items')
      if (!iRes.ok) {
        const body = await iRes.json().catch(() => ({}))
        throw new Error(body.error || 'Could not load notes')
      }
      setItems(await iRes.json())
    } catch (e) {
      setItemsError(e.message || 'Could not load notes')
      setItems([])
    } finally {
      setItemsLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function addItem(e) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    setItemsError(null)
    try {
      const res = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || res.statusText)
      }
      setName('')
      await load()
    } catch (e) {
      setItemsError(e.message || 'Could not add note')
    }
  }

  async function removeItem(id) {
    setItemsError(null)
    try {
      const res = await fetch(`/api/items/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Could not remove note')
      await load()
    } catch (e) {
      setItemsError(e.message || 'Could not remove note')
    }
  }

  async function runPrediction(e) {
    e.preventDefault()
    const sym = ticker.trim().toUpperCase()
    if (!sym) return
    setStockError(null)
    setPrediction(null)
    setStockLoading(true)
    try {
      const q = new URLSearchParams({ days: String(lookback) })
      const res = await fetch(
        `/api/stocks/${encodeURIComponent(sym)}/predict?${q}`
      )
      const body = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(body.error || 'Request failed')
      setPrediction(body)
    } catch (err) {
      setStockError(err.message || 'Request failed')
    } finally {
      setStockLoading(false)
    }
  }

  return (
    <div className="shell">
      <div className="shell__bg" aria-hidden="true" />
      <Header />
      <StatusBar health={health} loading={bootLoading} />

      <main id="main" className="shell__main">
        {bootError && (
          <div className="banner banner--error shell__banner" role="alert">
            {bootError}
          </div>
        )}

        <div className="shell__grid">
          <StocksPanel
            ticker={ticker}
            setTicker={setTicker}
            lookback={lookback}
            setLookback={setLookback}
            stockLoading={stockLoading}
            stockError={stockError}
            prediction={prediction}
            onPredict={runPrediction}
          />
          <ItemsPanel
            items={items}
            name={name}
            setName={setName}
            loading={itemsLoading}
            error={itemsError}
            onAdd={addItem}
            onRemove={removeItem}
          />
        </div>
      </main>

      <footer className="shell__footer">
        <p>
          Built with MongoDB, Express, React, and Node — production-oriented
          defaults (Helmet, compression, rate limits, SPA hosting in{' '}
          <code className="shell__code">NODE_ENV=production</code>).
        </p>
      </footer>
    </div>
  )
}
