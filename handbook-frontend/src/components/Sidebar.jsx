import { useState } from 'react'

// Shows public/logo.png if it exists, otherwise a simple gold emblem
function Logo() {
  const [hasImage, setHasImage] = useState(true)

  if (hasImage) {
    return (
      <img className="logo" src="/logo.png" alt="" onError={() => setHasImage(false)} />
    )
  }
  return (
    <svg className="logo" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#e5c582" />
      <circle cx="32" cy="32" r="24" fill="none" stroke="#8a5a1c" strokeWidth="2" />
      <path d="M18 24c5-2 10-2 14 1v19c-4-3-9-3-14-1zM46 24c-5-2-10-2-14 1v19c4-3 9-3 14-1z"
            fill="#fff6dc" stroke="#8a5a1c" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}

function ChatHistory({ chats, activeId, onOpenChat, onDeleteChat, disabled }) {
  if (chats.length === 0) return null

  return (
    <nav className="history" aria-label="Recent chats">
      <p className="history-title">Recent chats</p>
      <ul className="history-list">
        {chats.map((chat) => {
          const title = chat.title || 'New chat'
          return (
            <li key={chat.id} className={chat.id === activeId ? 'history-item active' : 'history-item'}>
              <button
                type="button"
                className="history-open"
                onClick={() => onOpenChat(chat.id)}
                disabled={disabled}
                title={title}
                aria-current={chat.id === activeId ? 'page' : undefined}
              >
                {title}
              </button>
              <button
                type="button"
                className="history-delete"
                onClick={() => onDeleteChat(chat.id)}
                disabled={disabled}
                aria-label={`Delete chat: ${title}`}
                title="Delete chat"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default function Sidebar({ chats, activeId, onNewChat, onOpenChat, onDeleteChat, disabled }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <Logo />
        <span className="brand-name">Handbook Assistant</span>
      </div>

      <button type="button" className="new-chat" onClick={onNewChat} disabled={disabled}>
        <span aria-hidden="true">+</span> New chat
      </button>

      <ChatHistory
        chats={chats}
        activeId={activeId}
        onOpenChat={onOpenChat}
        onDeleteChat={onDeleteChat}
        disabled={disabled}
      />

      <div className="sidebar-photo">
        {/* public/campus.png, turned black-and-white and tinted maroon in CSS */}
        <div className="sidebar-image" aria-hidden="true" />
        <div className="sidebar-tint" aria-hidden="true" />
        <p className="edition">
          <strong>University handbook</strong>
          <span>2024–2025 edition</span>
        </p>
      </div>
    </aside>
  )
}
