// Talks to the Python backend (agent/main.py --web).
export async function askHandbook(question, history) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, history }),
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
  return data.answer
}
