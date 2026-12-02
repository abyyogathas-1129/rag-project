import { useEffect, useRef } from 'react'

export default function WelcomeScreen({ onClose }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="welcome-screen"
      aria-labelledby="welcome-title"
      onClose={onClose}
    >
      <p>University of Kelaniya</p>
      <h2 id="welcome-title">Welcome to the Handbook Assistant</h2>
      <p>Ask questions about your student handbook and see the relevant PDF pages.</p>

      <form method="dialog">
        <button type="submit">Start chatting</button>
      </form>
    </dialog>
  )
}
