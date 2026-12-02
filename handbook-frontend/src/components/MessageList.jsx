import { useEffect, useRef } from 'react'

export default function MessageList({ messages }) {
  const listRef = useRef(null)

  // Keep the newest message in view
  useEffect(() => {
    const list = listRef.current
    list.scrollTop = list.scrollHeight
  }, [messages])

  return (
    <div ref={listRef} className="messages" role="log" aria-label="Chat messages">
      {messages.map((message) => (
        <p
          key={message.id}
          className={`message ${message.role}`}
          aria-label={message.role === 'user' ? 'You' : 'Chatbot'}
        >
          {message.text}
        </p>
      ))}
    </div>
  )
}
