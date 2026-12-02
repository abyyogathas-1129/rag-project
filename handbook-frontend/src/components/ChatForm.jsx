import { useState } from 'react'

export default function ChatForm({ onSend, disabled, inputRef }) {
  const [question, setQuestion] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const text = question.trim()
    if (!text) return
    setQuestion('')
    onSend(text)
  }

  return (
    <form className="composer" onSubmit={handleSubmit}>
      <input
        ref={inputRef}
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
        aria-label="Ask about the handbook"
        placeholder="Ask about the handbook..."
        maxLength={2000}
        required
      />
      <button type="submit" disabled={disabled}>
        Send <span aria-hidden="true">↑</span>
      </button>
    </form>
  )
}
