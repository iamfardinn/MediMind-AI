import { useState, useRef, useEffect, useMemo } from 'react'
import { ArrowUp, ArrowRight, Loader2, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import Bubble from '../components/Bubble'
import Swarm from '../components/home/Swarm'
import { useChatStore } from '../store/useChatStore'
import { streamGeminiResponse } from '../services/copilot'
import { useAuthStore } from '../store/useAuthStore'
import { useUserPlan } from '../hooks/useUserPlan'
import { getRemainingMessages, incrementDailyMessageCount, isAtDailyLimit, FREE_DAILY_LIMIT } from '../services/planGating'
import './chat.css'

const PROMPTS = [
  'I have a headache and a fever',
  'What are the signs of diabetes?',
  'How can I sleep better?',
  'Why am I always tired?',
]

function SignedOut() {
  return (
    <div className="sheet">
      <section className="ask">
        <div className="ask-copy">
          <h1>What's bothering you?</h1>
          <p>Ask about a symptom, a medicine or a worry, day or night. You get an answer in plain language, and a clear word when it's time to see a doctor.</p>
          <Link to="/login" className="btn btn-ink">Sign in to ask</Link>
          <small>Free for {FREE_DAILY_LIMIT} messages a day</small>
        </div>
        <div className="ask-stage">
          <Swarm shape="text:?" color="#1f1214" />
          <figure>
            <Bubble role="user">I have a headache and a mild fever.</Bubble>
            <Bubble role="assistant">Do you have a stiff neck, a rash or any confusion? If so, get medical help now. If not, rest and drink plenty of water.</Bubble>
            <figcaption>Example conversation</figcaption>
          </figure>
        </div>
      </section>
    </div>
  )
}

/** Today's free messages, one dot each */
function DayMeter({ left }: { left: number }) {
  return (
    <div className="meter">
      <p><b>{left}</b> of {FREE_DAILY_LIMIT} messages left today</p>
      <div aria-hidden="true">
        {Array.from({ length: FREE_DAILY_LIMIT }, (_, i) => <i key={i} className={i < left ? 'on' : undefined} />)}
      </div>
    </div>
  )
}

export default function Chat() {
  const { messages, isStreaming, streamingText, addMessage, setStreaming, appendStreamingText, finalizeStream, clearMessages } = useChatStore()
  const [input, setInput] = useState('')
  const logRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const { user } = useAuthStore()
  const { plan } = useUserPlan()
  const isFree = plan.planId === 'free'
  const remaining = useMemo(() => {
    if (user && isFree) return getRemainingMessages(user.uid)
    return FREE_DAILY_LIMIT
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isFree, messages.length])
  const atLimit = user ? isFree && isAtDailyLimit(user.uid) : false

  useEffect(() => {
    const log = logRef.current
    if (log) log.scrollTop = log.scrollHeight
  }, [messages, streamingText])

  if (!user) return <SignedOut />

  const handleSend = async () => {
    const text = input.trim()
    if (!text || isStreaming) return

    // Check daily limit for free users
    if (isFree && isAtDailyLimit(user.uid)) return
    // Increment counter for free users
    if (isFree) {
      incrementDailyMessageCount(user.uid)
    }

    addMessage({ role: 'user', content: text })
    setInput('')
    setStreaming(true)

    await streamGeminiResponse(
      text,
      (chunk) => appendStreamingText(chunk),
      () => finalizeStream(),
      (err) => {
        addMessage({ role: 'assistant', content: `⚠️ Error: ${err}. Please try again.` })
        finalizeStream()
      }
    )
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const empty = messages.length === 0 && !isStreaming

  return (
    <div className="sheet chat">
      <aside className="chat-side">
        <h1>Ask the AI</h1>
        <p className="chat-side-note">It explains symptoms and helps you decide what to do next. It can't diagnose you.</p>
        {isFree
          ? <DayMeter left={remaining} />
          : <p className="chat-side-note"><b>Unlimited messages</b> on your plan</p>}
        <div className="chat-side-foot">
          <p><b>Chest pain, trouble breathing or heavy bleeding?</b> Call your local emergency number now.</p>
          <Link to="/doctors">Book a doctor</Link>
        </div>
      </aside>

      <section className="chat-main" aria-label="Conversation">
        {!empty && <button className="chat-clear" onClick={clearMessages}><Trash2 aria-hidden="true" />Clear chat</button>}
        <div className="chat-log" ref={logRef} role="log" tabIndex={0} aria-label="Messages">
          {empty ? (
            <div className="chat-empty">
              <h2 className="big-title">What's bothering you?</h2>
              <ul>
                {PROMPTS.map(p => (
                  <li key={p}>
                    <button onClick={() => { setInput(p); textareaRef.current?.focus() }}>{p}<ArrowRight aria-hidden="true" /></button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <>
              {messages.map(m => <Bubble key={m.id} role={m.role} at={new Date(m.timestamp)}>{m.content}</Bubble>)}
              {isStreaming && (streamingText
                ? <Bubble role="assistant">{streamingText}</Bubble>
                : <div className="bub typing" role="status"><span className="sr-only">Writing an answer</span><i /><i /><i /></div>)}
            </>
          )}
        </div>

        {atLimit ? (
          <div className="chat-limit">
            <p><b>That's all {FREE_DAILY_LIMIT} for today.</b> You can ask again tomorrow, or get unlimited messages from $9 a month.</p>
            <Link to="/pricing" className="btn btn-paper">See plans</Link>
          </div>
        ) : (
          <div className="chat-box">
            <textarea
              aria-label="Your health question"
              ref={textareaRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Describe what you feel"
              rows={1}
            />
            <button onClick={handleSend} disabled={!input.trim() || isStreaming} aria-label="Send">
              {isStreaming ? <Loader2 className="animate-spin" aria-hidden="true" /> : <ArrowUp aria-hidden="true" />}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
