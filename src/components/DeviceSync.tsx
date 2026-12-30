import { useState } from 'react'
import { useChatStore } from '../store/useChatStore'
import { connectGoogleFit } from '../services/googleFit'

interface DeviceProps {
  title: string
  note: string
  connected: boolean
  connecting: boolean
  busy: boolean
  status: string
  progress: number
  error?: string
  onConnect: () => void
  onDisconnect: () => void
}

function Device({ title, note, connected, connecting, busy, status, progress, error, onConnect, onDisconnect }: DeviceProps) {
  return (
    <li>
      <div>
        <h3>{title}</h3>
        <p>{note}</p>
        {error && <p className="device-error" role="alert">{error}</p>}
      </div>
      {connecting ? (
        <div className="device-progress" role="status">
          <span>{status}</span>
          <i><i style={{ transform: `scaleX(${progress / 100})` }} /></i>
        </div>
      ) : (
        <button className={`btn ${connected ? 'btn-line' : 'btn-ink'}`} disabled={busy} onClick={connected ? onDisconnect : onConnect}>
          {connected ? 'Disconnect' : 'Connect'}<span className="sr-only"> {title}</span>
        </button>
      )}
    </li>
  )
}

export default function DeviceSync() {
  const { addVital } = useChatStore()
  const [connecting, setConnecting] = useState<'apple' | 'google' | null>(null)
  const [connected, setConnected] = useState<{ apple?: boolean; google?: boolean }>({})
  const [syncStatus, setSyncStatus] = useState('')
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<{ apple?: string; google?: string }>({})

  // ── Apple Health — simulated demo flow ──────────────────────────────────────
  const handleConnectApple = () => {
    if (connected.apple) return
    setError({})
    setConnecting('apple')
    setProgress(0)
    setSyncStatus('Authenticating securely...')

    const sequence = [
      { t: 600,  p: 25,  msg: 'Requesting permission...' },
      { t: 1400, p: 50,  msg: 'Establishing encrypted link...' },
      { t: 2200, p: 75,  msg: 'Fetching historical vitals...' },
      { t: 3000, p: 92,  msg: 'Processing health data...' },
      { t: 3600, p: 100, msg: 'Sync complete ✓' },
    ]

    sequence.forEach(({ t, p, msg }) => {
      setTimeout(() => {
        setProgress(p)
        setSyncStatus(msg)
        if (p === 100) {
          setTimeout(() => {
            setConnecting(null)
            setConnected(prev => ({ ...prev, apple: true }))
            const currentMonth = new Date().toLocaleString('en-US', { month: 'short' })
            addVital({
              date: `${currentMonth} (Apple)`,
              heartRate: Math.floor(Math.random() * 20 + 65),
              bloodPressureSys: Math.floor(Math.random() * 15 + 110),
              bloodPressureDia: Math.floor(Math.random() * 10 + 75),
              temperature: Number((Math.random() * 1.3 + 97.8).toFixed(1)),
              oxygenSat: Math.floor(Math.random() * 4 + 96),
            })
          }, 700)
        }
      }, t)
    })
  }

  // ── Google Fit — real OAuth 2.0 + Fitness REST API ──────────────────────────
  const handleConnectGoogle = async () => {
    if (connected.google) return
    setError({})
    setConnecting('google')
    setProgress(10)
    setSyncStatus('Opening Google sign-in...')

    try {
      setProgress(30)
      setSyncStatus('Waiting for Google permission...')

      const fitVitals = await connectGoogleFit()

      setProgress(70)
      setSyncStatus('Fetching your health data...')
      await new Promise(r => setTimeout(r, 600))

      setProgress(100)
      setSyncStatus('Sync complete ✓')
      await new Promise(r => setTimeout(r, 500))

      const currentMonth = new Date().toLocaleString('en-US', { month: 'short' })
      addVital({
        date: `${currentMonth} (Fit)`,
        heartRate:        fitVitals.heartRate        ?? Math.floor(Math.random() * 20 + 65),
        bloodPressureSys: fitVitals.bloodPressureSys ?? Math.floor(Math.random() * 15 + 110),
        bloodPressureDia: fitVitals.bloodPressureDia ?? Math.floor(Math.random() * 10 + 75),
        temperature:      fitVitals.temperature      ?? Number((Math.random() * 1.3 + 97.8).toFixed(1)),
        oxygenSat:        fitVitals.oxygenSat        ?? Math.floor(Math.random() * 4 + 96),
      })

      setConnecting(null)
      setConnected(prev => ({ ...prev, google: true }))
    } catch (err: unknown) {
      setConnecting(null)
      setProgress(0)
      const msg = err instanceof Error ? err.message : String(err)
      if (msg === 'popup_closed') return
      setError({
        google: msg.includes('VITE_GOOGLE_CLIENT_ID')
          ? 'Google Client ID not configured — add VITE_GOOGLE_CLIENT_ID to .env.local'
          : `Connection failed: ${msg}`,
      })
    }
  }

  const handleDisconnect = (provider: 'apple' | 'google') => {
    setConnected(prev => ({ ...prev, [provider]: false }))
    setError({})
  }

  const shared = { busy: connecting !== null, status: syncStatus, progress }

  return (
    <section className="devices" aria-labelledby="devices-h">
      <h2 id="devices-h" className="big-title">Connect a watch</h2>
      <ul>
        <Device
          {...shared}
          title="Google Fit"
          note="Sign in with Google to add your latest readings. Any that are missing are filled with sample values."
          connected={!!connected.google}
          connecting={connecting === 'google'}
          error={error.google}
          onConnect={handleConnectGoogle}
          onDisconnect={() => handleDisconnect('google')}
        />
        <Device
          {...shared}
          title="Apple Health"
          note="Preview only. It adds sample readings, not your own."
          connected={!!connected.apple}
          connecting={connecting === 'apple'}
          error={error.apple}
          onConnect={handleConnectApple}
          onDisconnect={() => handleDisconnect('apple')}
        />
      </ul>
    </section>
  )
}
