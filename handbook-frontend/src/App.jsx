import { useEffect, useRef, useState } from 'react'
import { askHandbook, getPageNumbers, makeTitle } from './api.js'
import { loadChats, makeId, saveChats, toHistory } from './chatStorage.js'
import ChatForm from './components/ChatForm.jsx'
import EmptyState from './components/EmptyState.jsx'
import MessageList from './components/MessageList.jsx'
import Sidebar from './components/Sidebar.jsx'

const MEMORY_TURNS = 4 // earlier question/answer pairs sent with each question

const makeMessage = (role, text) => ({ id: makeId(), role, text })

// Remembers in this browser whether the sidebar was closed
const SIDEBAR_KEY = 'handbook-sidebar-collapsed'
function loadCollapsed() {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === '1'
  } catch {
    return false
  }
}

export default function App() {
  const [chats, setChats] = useState(loadChats) // saved chats, newest first
  const [chatId, setChatId] = useState(null) // the open chat (null = new, not saved yet)
  const [messages, setMessages] = useState([])
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [collapsed, setCollapsed] = useState(loadCollapsed)
  const [pageNumbers, setPageNumbers] = useState({}) // PDF page -> page number printed in the book
  const inputRef = useRef(null)
  const bodyRef = useRef(null)
  const titlesRef = useRef({}) // AI-made chat names that arrived before the chat was saved

  const focusInput = () => inputRef.current?.focus()

  useEffect(() => {
    getPageNumbers().then(setPageNumbers)
  }, [])

  // Put the cursor back in the box after each answer
  useEffect(() => {
    if (!busy) focusInput()
  }, [busy])

  // Keep the open chat's messages in the saved list
  useEffect(() => {
    if (!chatId || messages.length === 0) return
    setChats((current) => {
      const existing = current.find((chat) => chat.id === chatId)
      if (existing?.messages === messages) return current // just opened, nothing new
      const updated = {
        id: chatId,
        title: existing?.title ?? titlesRef.current[chatId] ?? null,
        messages,
        updatedAt: Date.now(),
      }
      return [updated, ...current.filter((chat) => chat.id !== chatId)]
    })
  }, [chatId, messages])

  // Save to the browser whenever the list changes
  useEffect(() => saveChats(chats), [chats])

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_KEY, collapsed ? '1' : '0')
    } catch {
      // storage blocked: the sidebar just opens again next time
    }
  }, [collapsed])

  function showChat(id, chatMessages) {
    setChatId(id)
    setMessages(chatMessages)
    setStatus('')
    bodyRef.current?.scrollTo(0, 0)
    focusInput()
  }

  const newChat = () => showChat(null, [])

  function openChat(id) {
    const chat = chats.find((item) => item.id === id)
    if (chat) showChat(chat.id, chat.messages)
  }

  function deleteChat(id) {
    setChats((current) => current.filter((chat) => chat.id !== id))
    if (id === chatId) newChat()
  }

  async function sendQuestion(question) {
    const history = toHistory(messages).slice(-MEMORY_TURNS)
    if (!chatId) {
      // First message: this chat now gets saved, and the AI names it for the sidebar
      const id = makeId()
      setChatId(id)
      makeTitle(question)
        .catch(() => 'Untitled chat')
        .then((title) => {
          titlesRef.current[id] = title
          setChats((current) => current.map((chat) => (chat.id === id ? { ...chat, title } : chat)))
        })
    }

    setMessages((current) => [...current, makeMessage('user', question)])
    setBusy(true)
    setStatus('')

    try {
      const answer = await askHandbook(question, history)
      setMessages((current) => [...current, makeMessage('assistant', answer)])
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

  const firstVisit = chats.length === 0 && messages.length === 0 // nothing asked yet

  return (
    <div className={collapsed ? 'app sidebar-collapsed' : 'app'}>
      <Sidebar
        chats={chats}
        activeId={chatId}
        onNewChat={newChat}
        onOpenChat={openChat}
        onDeleteChat={deleteChat}
        disabled={busy}
        collapsed={collapsed}
        onToggle={() => setCollapsed((value) => !value)}
      />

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

        {/* is-empty puts the question box in the middle until the chat has a message */}
        <div className={messages.length === 0 ? 'chat-body is-empty' : 'chat-body'} ref={bodyRef}>
          {messages.length === 0 ? (
            <EmptyState onPick={sendQuestion} disabled={busy} firstVisit={firstVisit} />
          ) : (
            <MessageList messages={messages} busy={busy} pageNumbers={pageNumbers} />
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
