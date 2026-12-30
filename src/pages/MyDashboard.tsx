import { useState, type ReactNode } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { ArrowRight, Check } from 'lucide-react'
import Bubble from '../components/Bubble'
import DeviceSync from '../components/DeviceSync'
import TrendPanel from '../components/TrendPanel'
import Swarm from '../components/home/Swarm'
import { FEATURES, PLANS, billedAs, planById } from '../data/plans'
import { useAppointments } from '../hooks/useAppointments'
import { useUserPlan } from '../hooks/useUserPlan'
import { cancelAppointment, type Appointment } from '../services/appointments'
import { useAuthStore } from '../store/useAuthStore'
import { useChatStore, type Message } from '../store/useChatStore'
import './home.css'
import './dashboard.css'

type Tab = 'overview' | 'appointments' | 'history' | 'insights' | 'medications' | 'plans'

// ── Extract AI recommendations from assistant messages ──
function extractRecommendations(messages: { role: string; content: string }[]) {
  const aiMsgs = messages.filter(m => m.role === 'assistant')
  const recommendations: string[] = []
  const medications: string[] = []
  for (const msg of aiMsgs) {
    for (const line of msg.content.split('\n')) {
      const trimmed = line.replace(/\*\*/g, '').replace(/^[\s\-*•#]+/, '').trim()
      if (!trimmed || trimmed.length < 10) continue
      if (/tablet|capsule|mg|dose|medicine|medication|ibuprofen|paracetamol|acetaminophen|aspirin|antibiotic|antacid|omeprazole|metformin|amoxicillin/i.test(trimmed)) {
        if (!medications.includes(trimmed) && medications.length < 12) medications.push(trimmed)
      }
      if (/recommend|should|try|consider|suggest|avoid|important|ensure|drink|rest|sleep|exercise|consult|visit|doctor/i.test(trimmed)) {
        if (!recommendations.includes(trimmed) && recommendations.length < 12) recommendations.push(trimmed)
      }
    }
  }
  return { recommendations, medications }
}

const dayOf = (a: Appointment) => new Date(a.date + 'T00:00')
const howOf = (a: Appointment) => (a.consultationType === 'video' ? 'Video call' : 'In person')
const month = (d: Date) => d.toLocaleDateString('en-US', { month: 'short' })

/** The soonest visit that has not passed. The list arrives newest first. */
function nextVisit(upcoming: Appointment[]) {
  const now = new Date()
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  return upcoming.filter(a => a.date >= today).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0]
}

function Hero({ name, next, loading, onOpen }: { name: string; next?: Appointment; loading: boolean; onOpen: () => void }) {
  const day = next && dayOf(next)
  return (
    <section className="hero dash-hero">
      <div className="hero-copy">
        <h1>Hi, {name}</h1>
        <p>
          {day
            ? `Your next visit is on ${day.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}.`
            : loading ? 'Checking your appointments.' : 'You have no visits coming up. If something is bothering you, start here.'}
        </p>
        <div className="hero-cta">
          <Link to="/doctors" className="btn btn-ink">Book a doctor</Link>
          <Link to="/chat" className="btn btn-line">Ask the AI</Link>
        </div>
      </div>
      <div className="hero-stage">
        <span className="hero-word" aria-hidden="true">{day ? month(day) : 'Hello'}</span>
        <Swarm shape={day ? `text:${day.getDate()}` : 'heart'} />
      </div>
      {next && (
        <button className="hero-doc" onClick={onOpen}>
          <span className="hero-doc-who"><b>{next.doctorName}</b>{next.doctorSpecialty}</span>
          <span className="hero-doc-how">{howOf(next)}</span>
          <span className="hero-doc-fee">{next.time}</span>
          <ArrowRight aria-hidden="true" />
        </button>
      )}
    </section>
  )
}

function Empty({ title, children, to, cta }: { title: string; children: ReactNode; to: string; cta: string }) {
  return (
    <div className="dash-empty">
      <h2 className="big-title">{title}</h2>
      <p>{children}</p>
      <Link to={to} className="btn btn-ink">{cta}</Link>
    </div>
  )
}

function Overview({ messages, onHistory }: { messages: Message[]; onHistory: () => void }) {
  const { vitals } = useChatStore()
  const steps = [
    { to: '/chat', name: 'Ask the AI', what: 'About a symptom, a medicine or a worry' },
    { to: '/symptoms', name: 'Check symptoms', what: 'Find out how urgent it is' },
    { to: '/doctors', name: 'Book a doctor', what: 'By video or in person' },
  ]
  return (
    <>
      <div className="dash-two">
        <section aria-labelledby="do-h">
          <h2 id="do-h" className="big-title">What do you need?</h2>
          <ul className="dash-index">
            {steps.map(s => (
              <li key={s.to}><Link to={s.to}><span><b>{s.name}</b>{s.what}</span><ArrowRight aria-hidden="true" /></Link></li>
            ))}
          </ul>
        </section>
        <section className="dash-last" aria-labelledby="last-h">
          <h2 id="last-h">Last asked</h2>
          {messages.length ? (
            <>
              <div className="dash-last-log">
                {messages.slice(-2).map(m => <Bubble key={m.id} role={m.role} at={new Date(m.timestamp)}>{m.content}</Bubble>)}
              </div>
              <button className="btn btn-ink" onClick={onHistory}>See all messages</button>
            </>
          ) : (
            <>
              <p>Your questions and the answers will show up here.</p>
              <Link to="/chat" className="btn btn-ink">Ask your first question</Link>
            </>
          )}
        </section>
      </div>
      <TrendPanel vitals={vitals} />
      <DeviceSync />
    </>
  )
}

function Appointments({ items }: { items: Appointment[] }) {
  if (!items.length) return <Empty title="No visits yet" to="/doctors" cta="Find a doctor">Book a doctor by video or in person. You see the fee before you confirm.</Empty>
  // What is still ahead comes first, soonest at the top
  const ahead = items.filter(a => a.status === 'upcoming').reverse()
  const past = items.filter(a => a.status !== 'upcoming')
  return (
    <section aria-labelledby="visits-h">
    <h2 id="visits-h" className="sr-only">Your appointments</h2>
    <ul className="visits">
      {[...ahead, ...past].map(a => {
        const d = dayOf(a)
        return (
          <li key={a.id} className={`visit visit-${a.status}`}>
            <p className="visit-day"><b>{d.getDate()}</b>{month(d)} {d.getFullYear()}</p>
            <div className="visit-who">
              <h3>{a.doctorName}</h3>
              <p>{a.doctorSpecialty}</p>
              {a.notes && <p className="visit-note">Your note: {a.notes}</p>}
            </div>
            <p className="visit-how"><b>{a.time}</b>{howOf(a)}, ${a.fee}</p>
            <div className="visit-end">
              <span>{a.status === 'upcoming' ? 'Upcoming' : a.status === 'cancelled' ? 'Cancelled' : 'Completed'}</span>
              {a.status === 'upcoming' && <button onClick={() => cancelAppointment(a.id)} aria-label={`Cancel visit with ${a.doctorName}`}>Cancel visit</button>}
            </div>
          </li>
        )
      })}
    </ul>
    </section>
  )
}

function History({ messages }: { messages: Message[] }) {
  if (!messages.length) return <Empty title="Nothing asked yet" to="/chat" cta="Ask the AI">Your conversations are kept here, day by day.</Empty>
  const days = new Map<string, Message[]>()
  for (const m of messages) {
    const key = new Date(m.timestamp).toDateString()
    days.set(key, [...(days.get(key) ?? []), m])
  }
  return (
    <>
      {[...days].reverse().map(([key, msgs]) => {
        const d = new Date(key)
        return (
          <section key={key} className="day">
            <h2><b>{d.getDate()}</b>{month(d)} {d.getFullYear()}</h2>
            <div>{msgs.map(m => <Bubble key={m.id} role={m.role} at={new Date(m.timestamp)}>{m.content}</Bubble>)}</div>
          </section>
        )
      })}
      <Link to="/chat" className="btn btn-ink">Continue the chat</Link>
    </>
  )
}

function PlanTab() {
  const { plan } = useUserPlan()
  const mine = planById(plan.planId)
  const at = PLANS.indexOf(mine)
  return (
    <div className="myplan">
      <div className="myplan-now">
        <h2>{mine.name}</h2>
        <p className="myplan-price">${mine.price[plan.billing]}</p>
        <p>{mine.price.monthly ? 'A month. ' : ''}{billedAs(mine, plan.billing)}.</p>
        {mine.id !== 'premium' && <Link to="/pricing" className="btn btn-paper">{mine.id === 'free' ? 'See paid plans' : 'See Premium'}</Link>}
      </div>
      <div>
        <h2 className="big-title">What you have</h2>
        <ul>
          {FEATURES.filter(f => f.values[at]).map(f => (
            <li key={f.label}><Check aria-hidden="true" />{f.label}{typeof f.values[at] === 'string' && <b>{f.values[at]}</b>}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default function MyDashboard() {
  const { user } = useAuthStore()
  const { messages } = useChatStore()
  const { upcoming, appointments, loading } = useAppointments()
  const [tab, setTab] = useState<Tab>('overview')

  if (!user) return <Navigate to="/login" replace />

  const { recommendations, medications } = extractRecommendations(messages)
  const name = user.displayName?.trim().split(/\s+/)[0] || 'there'

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'appointments', label: 'Appointments', count: appointments.length },
    { id: 'history', label: 'Chat history', count: messages.length },
    { id: 'insights', label: 'AI advice', count: recommendations.length },
    { id: 'medications', label: 'Medicines', count: medications.length },
    { id: 'plans', label: 'My plan' },
  ]

  return (
    <div className="sheet dash">
      <Hero name={name} next={nextVisit(upcoming)} loading={loading} onOpen={() => setTab('appointments')} />

      <div className="dash-tabs" role="group" aria-label="Dashboard sections">
        {tabs.map(t => (
          <button key={t.id} aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>
            {t.label}{!!t.count && <sup>{t.count}</sup>}
          </button>
        ))}
      </div>

      <div className="dash-body">
        {tab === 'overview' && <Overview messages={messages} onHistory={() => setTab('history')} />}
        {tab === 'appointments' && <Appointments items={appointments} />}
        {tab === 'history' && <History messages={messages} />}
        {tab === 'insights' && (recommendations.length ? (
          <section className="notes">
            <div><h2 className="big-title">What the AI suggested</h2><p>Pulled from your chats. It can miss things, so check with a doctor before acting on it.</p></div>
            <ul>{recommendations.map(r => <li key={r}>{r}</li>)}</ul>
          </section>
        ) : <Empty title="No advice yet" to="/chat" cta="Ask the AI">Suggestions from your chats are collected here.</Empty>)}
        {tab === 'medications' && (medications.length ? (
          <section className="notes notes-meds">
            <div><h2 className="big-title">Medicines mentioned</h2><p><b>This is not a prescription.</b> The AI named these in your chats. Ask a doctor or pharmacist before you take any of them.</p></div>
            <ul>{medications.map(m => <li key={m}>{m}</li>)}</ul>
          </section>
        ) : <Empty title="No medicines yet" to="/chat" cta="Ask the AI">Any medicine the AI mentions in your chats is listed here.</Empty>)}
        {tab === 'plans' && <PlanTab />}
      </div>
    </div>
  )
}
