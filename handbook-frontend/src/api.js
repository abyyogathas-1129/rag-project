// Talks to the Python backend (agent/main.py --web).
export async function askHandbook(question, history) {
  const data = await post('/api/chat', { question, history })
  return data.answer
}

// A short name for a chat (shown in the sidebar)
export async function makeTitle(question) {
  const data = await post('/api/title', { question })
  return data.title
}

// PDF page -> the page number printed in the book, like {"11": "5"}.
// The first PDF pages (cover, roman numbers) aren't counted in the book's numbering.
export async function getPageNumbers() {
  try {
    const response = await fetch('/api/page-numbers')
    return response.ok ? await response.json() : {}
  } catch {
    return {} // links then just show the PDF page
  }
}

async function post(url, body) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  let data = {}
  try {
    data = await response.json()
  } catch {
    // Not JSON: usually means the Python server isn't running
  }

  if (!response.ok) {
    throw new Error(data.error || `The server replied with error ${response.status}.`)
  }
  return data
}
