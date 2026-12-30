import type { ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import type { MessageRole } from '../store/useChatStore'

/** One chat message, the same on the chat page and in the dashboard history. */
export default function Bubble({ role, at, children }: { role: MessageRole; at?: Date; children: string | ReactNode }) {
  const mine = role === 'user'
  return (
    <div className={mine ? 'bub bub-me' : 'bub'}>
      <span className="sr-only">{mine ? 'You: ' : 'MediMind AI: '}</span>
      {!mine && typeof children === 'string'
        ? <div className="chat-bubble-md"><ReactMarkdown>{children}</ReactMarkdown></div>
        : children}
      {at && <time dateTime={at.toISOString()}>{at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>}
    </div>
  )
}
