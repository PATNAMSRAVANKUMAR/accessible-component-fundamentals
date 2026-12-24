import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import './Disclosure.css'

export interface DisclosureProps {
  label: string
  children: ReactNode
  defaultExpanded?: boolean
}

export function Disclosure({
  label,
  children,
  defaultExpanded = false,
}: DisclosureProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded)
  const panelId = useId()

  function handleToggle() {
    setIsExpanded((current) => !current)
  }

  return (
    <div className="disclosure">
      <button
        type="button"
        className="disclosure-trigger"
        aria-expanded={isExpanded}
        aria-controls={panelId}
        onClick={handleToggle}
      >
        <svg
          className={
            isExpanded
              ? 'disclosure-icon disclosure-icon--expanded'
              : 'disclosure-icon'
          }
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M6 4L10 8L6 12"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="disclosure-label">{label}</span>
      </button>

      <div id={panelId} className="disclosure-panel" hidden={!isExpanded}>
        {children}
      </div>
    </div>
  )
}
