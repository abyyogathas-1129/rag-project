import { useEffect, useRef } from 'react'

export default function MessageList({ messages, busy }) {
  const endRef = useRef(null)

  // Keep the newest message in view
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [messages, busy])

  return (
    <div className="messages" role="log" aria-label="Chat messages">
      {messages.map((message) => (
        <p
          key={message.id}
          className={`message ${message.role}`}
          aria-label={message.role === 'user' ? 'You' : 'Chatbot'}
        >
          {message.text}
        </p>
      ))}
      {busy && <p className="message assistant pending">Searching the handbook…</p>}
      <div ref={endRef} />
    </div>
  )
}
