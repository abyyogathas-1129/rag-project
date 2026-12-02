import { useEffect, useRef, useState } from 'react'
import { askHandbook } from './api.js'
import ChatForm from './components/ChatForm.jsx'
import MessageList from './components/MessageList.jsx'
import WelcomeScreen from './components/WelcomeScreen.jsx'

const FIRST_MESSAGE = 'What would you like to know about the university handbook?'

let nextId = 0
const makeMessage = (role, text) => ({ id: nextId++, role, text })

export default function App() {
  const [messages, setMessages] = useState(() => [makeMessage('assistant', FIRST_MESSAGE)])
  const [history, setHistory] = useState([]) // [{ question, answer }] sent to the backend
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const inputRef = useRef(null)

  const focusInput = () => inputRef.current?.focus()

  // Put the cursor back in the box after each answer
  useEffect(() => {
    if (!busy) focusInput()
  }, [busy])

  function newChat() {
    setMessages([makeMessage('assistant', FIRST_MESSAGE)])
    setHistory([])
    setStatus('')
    focusInput()
  }

  async function sendQuestion(question) {
    setMessages((current) => [...current, makeMessage('user', question)])
    setBusy(true)
    setStatus('Searching the handbook...')

    try {
      const answer = await askHandbook(question, history.slice(-3))
      setMessages((current) => [...current, makeMessage('assistant', answer)])
      setHistory((current) => [...current, { question, answer }])
      setStatus('')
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
    <main>
      <section className="panel" aria-label="University handbook chat">
        <header className="panel-header">
          <h1>Kelaniya Handbook Assistant</h1>
          <button type="button" className="reset" onClick={newChat} disabled={busy}>
            New chat
          </button>
        </header>

        <MessageList messages={messages} />

        <div className="input-area">
          <p className="status" role="status">{status}</p>
          <ChatForm onSend={sendQuestion} disabled={busy} inputRef={inputRef} />
        </div>
      </section>

      <WelcomeScreen onClose={focusInput} />
    </main>
  )
}
