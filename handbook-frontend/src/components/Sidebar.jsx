import { useRef, useState } from 'react'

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

function ChatHistory({ chats, searching, activeId, onOpenChat, onDeleteChat, disabled }) {
  if (chats.length === 0) {
    return searching ? <p className="history-empty">No matching chats</p> : null
  }

  return (
    <nav className="history" aria-label="Recent chats">
      <p className="history-title">{searching ? 'Results' : 'Recent chats'}</p>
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

// A chat matches if its name or anything said in it contains the search words
function matches(chat, query) {
  const words = query.toLowerCase()
  return (
    (chat.title ?? '').toLowerCase().includes(words) ||
    chat.messages.some((message) => message.text.toLowerCase().includes(words))
  )
}

export default function Sidebar({
  chats,
  activeId,
  onNewChat,
  onOpenChat,
  onDeleteChat,
  disabled,
  collapsed,
  onToggle,
}) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const searchRef = useRef(null)

  const searching = searchOpen && query.trim() !== ''
  const shownChats = searching ? chats.filter((chat) => matches(chat, query.trim())) : chats

  function closeSearch() {
    setSearchOpen(false)
    setQuery('')
  }

  function toggleSearch() {
    if (searchOpen && !collapsed) {
      closeSearch()
      return
    }
    if (collapsed) onToggle() // open the sidebar so the search box has room
    setSearchOpen(true)
    setTimeout(() => searchRef.current?.focus())
  }

  return (
    <aside className={collapsed ? 'sidebar collapsed' : 'sidebar'}>
      <div className="sidebar-tools">
        <button
          type="button"
          className="icon-button"
          onClick={toggleSearch}
          aria-label="Search chats"
          aria-pressed={searchOpen && !collapsed}
          title="Search chats"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.5 4.5" />
          </svg>
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={onToggle}
          aria-label={collapsed ? 'Open sidebar' : 'Close sidebar'}
          aria-expanded={!collapsed}
          title={collapsed ? 'Open sidebar' : 'Close sidebar'}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3.5" y="4.5" width="17" height="15" rx="3" />
            <path d="M9.5 4.5v15" />
          </svg>
        </button>
      </div>

      <div className="brand">
        <Logo />
        <span className="brand-name">Handbook Assistant</span>
      </div>

      <button
        type="button"
        className="new-chat"
        onClick={onNewChat}
        disabled={disabled}
        aria-label="New chat"
        title={collapsed ? 'New chat' : undefined}
      >
        <span className="new-chat-plus" aria-hidden="true">+</span>
        <span className="new-chat-label">New chat</span>
      </button>

      {searchOpen && !collapsed && (
        <div className="history-search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => event.key === 'Escape' && closeSearch()}
            placeholder="Search chats"
            aria-label="Search chats"
          />
        </div>
      )}

      {!collapsed && (
        <ChatHistory
          chats={shownChats}
          searching={searching}
          activeId={activeId}
          onOpenChat={onOpenChat}
          onDeleteChat={onDeleteChat}
          disabled={disabled}
        />
      )}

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
