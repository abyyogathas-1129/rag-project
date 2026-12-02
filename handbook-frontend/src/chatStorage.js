// Saves past chats in this browser (localStorage), so they show in the sidebar after a reload.
const STORAGE_KEY = 'handbook-chats'
const MAX_CHATS = 30 // older chats are dropped so storage stays small

export function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function loadChats() {
  try {
    const chats = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(chats) ? chats.filter((chat) => chat?.id && Array.isArray(chat.messages)) : []
  } catch {
    return [] // storage blocked or broken data: start fresh
  }
}

export function saveChats(chats) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats.slice(0, MAX_CHATS)))
  } catch {
    // storage full or blocked: the chats still work until the page is closed
  }
}

// The question/answer pairs the backend uses as memory
export function toHistory(messages) {
  const turns = []
  for (let i = 0; i < messages.length - 1; i++) {
    if (messages[i].role === 'user' && messages[i + 1].role === 'assistant') {
      turns.push({ question: messages[i].text, answer: messages[i + 1].text })
    }
  }
  return turns
}
