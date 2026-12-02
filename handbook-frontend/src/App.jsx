import { useEffect, useRef, useState } from 'react'
import { askHandbook } from './api.js'
import ChatForm from './components/ChatForm.jsx'
import EmptyState from './components/EmptyState.jsx'
import MessageList from './components/MessageList.jsx'
import Sidebar from './components/Sidebar.jsx'

let nextId = 0
const makeMessage = (role, text) => ({ id: nextId++, role, text })

export default function App() {
  const [messages, setMessages] = useState([])
  const [history, setHistory] = useState([]) // [{ question, answer }] sent to the backend
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const inputRef = useRef(null)
  const bodyRef = useRef(null)

  const focusInput = () => inputRef.current?.focus()

  // Put the cursor back in the box after each answer
  useEffect(() => {
    if (!busy) focusInput()
  }, [busy])

  function newChat() {
    setMessages([])
    setHistory([])
    setStatus('')
    bodyRef.current?.scrollTo(0, 0) // show the start page from the top again
    focusInput()
  }

  async function sendQuestion(question) {
    setMessages((current) => [...current, makeMessage('user', question)])
    setBusy(true)
    setStatus('')

    try {
      const answer = await askHandbook(question, history.slice(-3))
      setMessages((current) => [...current, makeMessage('assistant', answer)])
      setHistory((current) => [...current, { question, answer }])
    } catch (error) {
      setMessages((current) => [
        ...current,
        makeMessage('error', `Sorry, that didn't work: ${error.message}`),
      ])
      setStatus('Check that the Python server is running (python agent/main.py --web), then try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="app">
      <Sidebar onNewChat={newChat} disabled={busy} />

      <main className="chat" aria-label="University handbook chat">
        <header className="topbar">
          <span>University of Kelaniya</span>
          <a className="download" href="/api/handbook.pdf" download>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14" fill="none"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>
              Download<span className="download-extra"> handbook</span>
            </span>
          </a>
        </header>

        <div className={messages.length === 0 ? 'chat-body is-empty' : 'chat-body'} ref={bodyRef}>
          {messages.length === 0 ? (
            <EmptyState onPick={sendQuestion} disabled={busy} />
          ) : (
            <MessageList messages={messages} busy={busy} />
          )}
        </div>

        <div className="composer-row">
          <div className="composer-area">
            {status && <p className="status" role="status">{status}</p>}
            <ChatForm onSend={sendQuestion} disabled={busy} inputRef={inputRef} />
          </div>
        </div>
      </main>
    </div>
  )
}
