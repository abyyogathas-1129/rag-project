// Small line icons for the suggestion cards
const ICONS = {
  registration: (
    <>
      <rect x="8" y="2" width="8" height="4" rx="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h4" />
    </>
  ),
  exams: <path d="M22 10 12 5 2 10l10 5 10-5zM6 12v5c3 3 9 3 12 0v-5" />,
  support: (
    <>
      <circle cx="9" cy="7" r="4" />
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
}

const SUGGESTIONS = [
  { icon: 'registration', topic: 'Registration', question: 'How do I register for a course?' },
  { icon: 'exams', topic: 'Exams', question: 'How do I request an exam result review?' },
  { icon: 'support', topic: 'Student support', question: 'What student support services are described?' },
]

// The welcome text and example cards are only shown until the first chat;
// after that a new chat starts with just the question box.
export default function EmptyState({ onPick, disabled, firstVisit = true }) {
  if (!firstVisit) return null

  return (
    <div className="empty-state">
      <p className="eyebrow">
        <span className="eyebrow-dot" aria-hidden="true" />
        Student Handbook 2024–2025
      </p>
      <h1>
        What would you like to <em>know?</em>
      </h1>
      <p className="intro">
        Ask about registration, exams, or student support.
      </p>

      <div className="suggestions">
        {SUGGESTIONS.map(({ icon, topic, question }) => (
          <button
            key={topic}
            type="button"
            className="suggestion"
            onClick={() => onPick(question)}
            disabled={disabled}
          >
            <span className="suggestion-head">
              <svg className="suggestion-icon" viewBox="0 0 24 24" aria-hidden="true">
                {ICONS[icon]}
              </svg>
              <span className="suggestion-topic">{topic}</span>
              <svg className="suggestion-arrow" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 17 17 7M8 7h9v9" />
              </svg>
            </span>
            <span className="suggestion-question">{question}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
