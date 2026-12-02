const SUGGESTIONS = [
  { topic: 'Registration', question: 'How do I register for a course?' },
  { topic: 'Exams', question: 'How do I request an exam result review?' },
  { topic: 'Student support', question: 'What student support services are described?' },
]

export default function EmptyState({ onPick, disabled }) {
  return (
    <div className="empty-state">
      <h1>What would you like to know?</h1>
      <p className="intro">
        Ask about university procedures and find the relevant pages in the handbook.
      </p>

      <div className="suggestions">
        {SUGGESTIONS.map(({ topic, question }) => (
          <button
            key={topic}
            type="button"
            className="suggestion"
            onClick={() => onPick(question)}
            disabled={disabled}
          >
            <span className="suggestion-topic">
              {topic}
              <span aria-hidden="true">↗</span>
            </span>
            <span className="suggestion-question">{question}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
