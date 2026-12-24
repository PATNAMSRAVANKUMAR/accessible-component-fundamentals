import { useId, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import './Tabs.css'

export interface TabItem {
  id: string
  label: string
  content: ReactNode
  disabled?: boolean
}

export interface TabsProps {
  items: readonly TabItem[]
  label: string
  defaultActiveId?: string
}

function getInitialActiveId(
  items: readonly TabItem[],
  defaultActiveId?: string,
): string | null {
  if (defaultActiveId) {
    const requested = items.find(
      (item) => item.id === defaultActiveId && !item.disabled,
    )
    if (requested) {
      return requested.id
    }
  }

  return items.find((item) => !item.disabled)?.id ?? null
}

function findNextEnabledIndex(
  items: readonly TabItem[],
  startIndex: number,
  step: 1 | -1,
): number {
  const count = items.length
  for (let offset = 1; offset <= count; offset += 1) {
    const candidateIndex = (startIndex + step * offset + count) % count
    if (!items[candidateIndex]?.disabled) {
      return candidateIndex
    }
  }
  return startIndex
}

export function Tabs({ items, label, defaultActiveId }: TabsProps) {
  const baseId = useId()
  const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map())
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    getInitialActiveId(items, defaultActiveId),
  )

  const enabledItems = items.filter((item) => !item.disabled)
  const activeId =
    enabledItems.find((item) => item.id === selectedId)?.id ??
    enabledItems[0]?.id ??
    null

  function getTabId(itemId: string): string {
    return `${baseId}-tab-${itemId}`
  }

  function getPanelId(itemId: string): string {
    return `${baseId}-panel-${itemId}`
  }

  function activateAndFocusTab(item: TabItem) {
    setSelectedId(item.id)
    tabRefs.current.get(item.id)?.focus()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (enabledItems.length === 0) {
      return
    }

    let nextItem: TabItem | undefined

    switch (event.key) {
      case 'ArrowRight': {
        const nextIndex = findNextEnabledIndex(items, index, 1)
        nextItem = items[nextIndex]
        break
      }
      case 'ArrowLeft': {
        const prevIndex = findNextEnabledIndex(items, index, -1)
        nextItem = items[prevIndex]
        break
      }
      case 'Home': {
        nextItem = enabledItems[0]
        break
      }
      case 'End': {
        nextItem = enabledItems[enabledItems.length - 1]
        break
      }
      default:
        return
    }

    if (nextItem) {
      event.preventDefault()
      activateAndFocusTab(nextItem)
    }
  }

  function setTabRef(itemId: string, element: HTMLButtonElement | null) {
    if (element) {
      tabRefs.current.set(itemId, element)
    } else {
      tabRefs.current.delete(itemId)
    }
  }

  if (items.length === 0) {
    return null
  }

  return (
    <div className="tabs">
      <div
        className="tabs-list"
        role="tablist"
        aria-label={label}
        aria-orientation="horizontal"
      >
        {items.map((item, index) => {
          const isSelected = item.id === activeId
          return (
            <button
              key={item.id}
              ref={(element) => setTabRef(item.id, element)}
              type="button"
              role="tab"
              id={getTabId(item.id)}
              className={
                isSelected ? 'tabs-trigger tabs-trigger--active' : 'tabs-trigger'
              }
              aria-selected={isSelected}
              aria-controls={getPanelId(item.id)}
              tabIndex={isSelected ? 0 : -1}
              disabled={item.disabled}
              onClick={() => setSelectedId(item.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      {items.map((item) => {
        const isSelected = item.id === activeId
        return (
          <div
            key={item.id}
            role="tabpanel"
            id={getPanelId(item.id)}
            aria-labelledby={getTabId(item.id)}
            className="tabs-panel"
            tabIndex={0}
            hidden={!isSelected}
          >
            {item.content}
          </div>
        )
      })}
    </div>
  )
}
