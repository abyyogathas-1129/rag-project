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
    <>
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
          Send
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
        </button>
      </form>
      <p className="composer-note">
        Answers come from the Student Handbook. Check important details with your faculty.
      </p>
    </>
  )
}
