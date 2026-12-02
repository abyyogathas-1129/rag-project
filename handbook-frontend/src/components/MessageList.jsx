import { useEffect, useRef } from 'react'

// Matches page references like [PDF page 42], [PDF pages 42–43] or [PDF pages 12–13, 115]
const CITATION = /\[PDF pages? ([\d\s,–-]+)\]/g
const PAGE_RANGE = /^(\d+)(?:\s*[–-]\s*(\d+))?$/

// The label shows the page number printed in the book (the PDF has extra pages at
// the start, so PDF page 11 is book page 5). The link opens the exact PDF page.
function citationLabel(startPage, endPage, pageNumbers) {
  const start = pageNumbers[startPage]
  const end = endPage && pageNumbers[endPage]
  if (!start) return endPage ? `PDF p. ${startPage}–${endPage}` : `PDF p. ${startPage}`
  return end && Number(end) > Number(start) ? `p. ${start}–${end}` : `p. ${start}`
}

function CitationLink({ startPage, endPage, pageNumbers }) {
  return (
    <a
      className="citation"
      href={`/api/handbook.pdf?view=1#page=${startPage}`}
      target="_blank"
      rel="noopener noreferrer"
      title={`Open the handbook PDF at page ${startPage}`}
    >
      {citationLabel(startPage, endPage, pageNumbers)}
      <span className="sr-only">
        {' '}(opens the handbook, PDF page {endPage ? `${startPage}–${endPage}` : startPage})
      </span>
    </a>
  )
}

// Turns the page references in an answer into links that open the handbook at that page
function withCitationLinks(text, pageNumbers) {
  const parts = []
  let last = 0
  for (const match of text.matchAll(CITATION)) {
    const ranges = match[1].split(',').map((part) => part.trim().match(PAGE_RANGE))
    if (ranges.some((range) => !range)) continue // not a page list we understand: leave as text

    parts.push(text.slice(last, match.index))
    ranges.forEach(([, startPage, endPage], number) => {
      parts.push(
        <CitationLink
          key={`${match.index}-${number}`}
          startPage={startPage}
          endPage={endPage}
          pageNumbers={pageNumbers}
        />,
      )
    })
    last = match.index + match[0].length
  }
  parts.push(text.slice(last))
  return parts
}

export default function MessageList({ messages, busy, pageNumbers = {} }) {
  const endRef = useRef(null)

  // Keep the newest message in view
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [messages, busy])

  return (
    <div className="messages" role="log" aria-label="Chat messages">
      {messages.map((message) => (
        <p
          key={message.id}
          className={`message ${message.role}`}
          aria-label={message.role === 'user' ? 'You' : 'Chatbot'}
        >
          {message.role === 'assistant' ? withCitationLinks(message.text, pageNumbers) : message.text}
        </p>
      ))}
      {busy && <p className="message assistant pending">Searching the handbook…</p>}
      <div ref={endRef} />
    </div>
  )
}
