import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Disclosure } from './components/Disclosure'
import { Modal } from './components/Modal'
import { Tabs } from './components/Tabs'
import type { TabItem } from './components/Tabs'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Tabs as ShadcnTabs,
  TabsContent as ShadcnTabsContent,
  TabsList as ShadcnTabsList,
  TabsTrigger as ShadcnTabsTrigger,
} from '@/components/ui/tabs'
import './App.css'

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [projectName, setProjectName] = useState('FlyRank FE-05')
  const [notifyTeam, setNotifyTeam] = useState(true)
  const [savedSummary, setSavedSummary] = useState<string | null>(null)
  const [tabCheckNote, setTabCheckNote] = useState<string | null>(null)
  const [isShadcnDialogOpen, setIsShadcnDialogOpen] = useState(false)
  const [shadcnProjectName, setShadcnProjectName] = useState('FlyRank FE-05')
  const [shadcnNotifyTeam, setShadcnNotifyTeam] = useState(true)
  const [shadcnSavedSummary, setShadcnSavedSummary] = useState<string | null>(
    null,
  )
  const [shadcnTabNote, setShadcnTabNote] = useState<string | null>(null)
  const nameInputRef = useRef<HTMLInputElement | null>(null)

  const demoTabs: readonly TabItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      content: (
        <p>
          This tab list uses <strong>automatic activation</strong>: pressing{' '}
          <code>ArrowLeft</code>, <code>ArrowRight</code>, <code>Home</code>, or{' '}
          <code>End</code> moves focus and immediately shows the matching panel.
        </p>
      ),
    },
    {
      id: 'keyboard',
      label: 'Keyboard shortcuts',
      content: (
        <div>
          <p>Try these keys while a tab is focused:</p>
          <ul>
            <li>
              <code>Tab</code> enters the tab list on the selected tab, then
              moves straight into the active panel.
            </li>
            <li>
              <code>ArrowLeft</code> / <code>ArrowRight</code> move and wrap
              between tabs.
            </li>
            <li>
              <code>Home</code> / <code>End</code> jump to the first or last
              tab.
            </li>
          </ul>
        </div>
      ),
    },
    {
      id: 'actions',
      label: 'Panel control',
      content: (
        <div className="tabs-demo-action">
          <p>
            This panel includes a focusable button so you can verify{' '}
            <code>Tab</code> reaches controls inside the active panel cleanly.
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setTabCheckNote('Activated button inside tab panel')}
          >
            Test panel button
          </button>
          {tabCheckNote ? (
            <p className="status-note" role="status">
              {tabCheckNote}
            </p>
          ) : null}
        </div>
      ),
    },
  ]

  function handleCloseModal() {
    setIsModalOpen(false)
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedName = projectName.trim() || 'Untitled project'
    setSavedSummary(
      `${trimmedName} (${notifyTeam ? 'team notified' : 'no notification'})`,
    )
    setIsModalOpen(false)
  }

  function handleShadcnSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedName = shadcnProjectName.trim() || 'Untitled project'
    setShadcnSavedSummary(
      `${trimmedName} (${shadcnNotifyTeam ? 'team notified' : 'no notification'})`,
    )
    setIsShadcnDialogOpen(false)
  }

  return (
    <main className="playground">
      <header className="playground-header">
        <p className="eyebrow">FlyRank FE-05</p>
        <h1>Accessible Components Playground</h1>
        <p className="subtitle">
          Hand-built React + TypeScript components following W3C ARIA patterns.
        </p>
      </header>

      <section className="section-group" aria-label="Manual components">
        <p className="section-group-label">
          Manual components (built from scratch)
        </p>

        <section className="demo-card" aria-labelledby="modal-section-heading">
        <h2 id="modal-section-heading">1. Modal Dialog</h2>
        <p>
          Open the dialog and try navigating strictly with <code>Tab</code>,{' '}
          <code>Shift+Tab</code>, and <code>Escape</code>. The extra controls
          around the trigger help verify focus cannot escape to the page behind.
        </p>

        <div className="button-row">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setSavedSummary('Clicked the control before modal')}
          >
            Control before
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setIsModalOpen(true)}
          >
            Edit project settings
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setSavedSummary('Clicked the control after modal')}
          >
            Control after
          </button>
        </div>

        {savedSummary ? (
          <p className="status-note" role="status">
            Last action: {savedSummary}
          </p>
        ) : null}

        <Modal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          title="Edit project settings"
          description="Update the project name and notification preference."
          initialFocusRef={nameInputRef}
        >
          <form className="modal-form" onSubmit={handleSave}>
            <label className="field">
              <span className="field-label">Project name</span>
              <input
                ref={nameInputRef}
                type="text"
                className="text-input"
                value={projectName}
                onChange={(event) => setProjectName(event.target.value)}
              />
            </label>

            <label className="checkbox-field">
              <input
                type="checkbox"
                checked={notifyTeam}
                onChange={(event) => setNotifyTeam(event.target.checked)}
              />
              <span>Notify team members about this change</span>
            </label>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCloseModal}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save changes
              </button>
            </div>
          </form>
        </Modal>
      </section>

      <section className="demo-card" aria-labelledby="tabs-section-heading">
        <h2 id="tabs-section-heading">2. Tabs</h2>
        <p>
          Only the selected tab is in the <code>Tab</code> sequence (roving{' '}
          <code>tabIndex</code>). Use the arrow keys, <code>Home</code>, and{' '}
          <code>End</code> to switch tabs.
        </p>

        <Tabs
          items={demoTabs}
          label="Accessibility component notes"
          defaultActiveId="overview"
        />

        <div className="button-row">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setTabCheckNote('Focused control after tabs')}
          >
            Control after tabs
          </button>
        </div>
      </section>

      <section
        className="demo-card"
        aria-labelledby="disclosure-section-heading"
      >
        <h2 id="disclosure-section-heading">3. Disclosure</h2>
        <p>
          Each disclosure uses a native <code>button</code> with{' '}
          <code>aria-expanded</code> and <code>aria-controls</code> pointing to
          a unique panel ID. Press <code>Enter</code> or <code>Space</code> to
          toggle.
        </p>

        <div className="disclosure-stack">
          <Disclosure label="How does a disclosure differ from an accordion?">
            <p>
              A disclosure is a standalone show/hide button that controls one
              section of content independently. Multiple disclosures can be open
              at the same time, and each one simply toggles with{' '}
              <code>Enter</code> or <code>Space</code>.
            </p>
          </Disclosure>

          <Disclosure label="Keyboard testing reference link">
            <p>
              When collapsed, this panel is hidden from both view and the{' '}
              <code>Tab</code> order. When expanded, you can tab straight to
              this reference:{' '}
              <a
                href="https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/"
                target="_blank"
                rel="noreferrer"
              >
                W3C ARIA Disclosure Pattern
              </a>
              .
            </p>
          </Disclosure>
        </div>
      </section>
      </section>

      <section className="section-group" aria-label="shadcn/ui components">
        <p className="section-group-label">
          shadcn/ui components (generated, wrapped around @base-ui/react)
        </p>

        <section
          className="demo-card shadcn-card"
          aria-labelledby="shadcn-dialog-heading"
        >
          <h2 id="shadcn-dialog-heading">4. shadcn/ui Dialog</h2>
          <p>
            Generated at <code>src/components/ui/dialog.tsx</code>. Compare
            initial focus, Escape handling, focus trap, and focus return with
            the manual modal above.
          </p>

          <div className="button-row">
            <Button
              variant="outline"
              onClick={() =>
                setShadcnSavedSummary('Clicked control before shadcn dialog')
              }
            >
              Control before
            </Button>

            <Dialog
              open={isShadcnDialogOpen}
              onOpenChange={setIsShadcnDialogOpen}
            >
              <DialogTrigger render={<Button />}>
                Edit project settings (shadcn)
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit project settings</DialogTitle>
                  <DialogDescription>
                    Update the project name and notification preference.
                  </DialogDescription>
                </DialogHeader>

                <form className="modal-form" onSubmit={handleShadcnSave}>
                  <label className="field">
                    <span className="field-label">Project name</span>
                    <input
                      type="text"
                      className="text-input"
                      value={shadcnProjectName}
                      onChange={(event) =>
                        setShadcnProjectName(event.target.value)
                      }
                    />
                  </label>

                  <label className="checkbox-field">
                    <input
                      type="checkbox"
                      checked={shadcnNotifyTeam}
                      onChange={(event) =>
                        setShadcnNotifyTeam(event.target.checked)
                      }
                    />
                    <span>Notify team members about this change</span>
                  </label>

                  <DialogFooter>
                    <DialogClose render={<Button variant="outline" />}>
                      Cancel
                    </DialogClose>
                    <Button type="submit">Save changes</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>

            <Button
              variant="outline"
              onClick={() =>
                setShadcnSavedSummary('Clicked control after shadcn dialog')
              }
            >
              Control after
            </Button>
          </div>

          {shadcnSavedSummary ? (
            <p className="status-note" role="status">
              Last action: {shadcnSavedSummary}
            </p>
          ) : null}
        </section>

        <section
          className="demo-card shadcn-card"
          aria-labelledby="shadcn-tabs-heading"
        >
          <h2 id="shadcn-tabs-heading">5. shadcn/ui Tabs</h2>
          <p>
            Generated at <code>src/components/ui/tabs.tsx</code>. Test{' '}
            <code>ArrowLeft</code>, <code>ArrowRight</code>, <code>Home</code>,{' '}
            <code>End</code>, and <code>Tab</code> activation behavior against
            the manual tabs above.
          </p>

          <ShadcnTabs defaultValue="overview">
            <ShadcnTabsList aria-label="shadcn accessibility notes">
              <ShadcnTabsTrigger value="overview">Overview</ShadcnTabsTrigger>
              <ShadcnTabsTrigger value="keyboard">
                Keyboard shortcuts
              </ShadcnTabsTrigger>
              <ShadcnTabsTrigger value="actions">
                Panel control
              </ShadcnTabsTrigger>
            </ShadcnTabsList>

            <ShadcnTabsContent value="overview" className="shadcn-tab-panel">
              <p>
                Built with <code>@base-ui/react/tabs</code>. Check whether
                moving focus with arrow keys activates the panel automatically
                or requires pressing <code>Enter</code> / <code>Space</code>.
              </p>
            </ShadcnTabsContent>

            <ShadcnTabsContent value="keyboard" className="shadcn-tab-panel">
              <p>
                Check the DOM attributes in DevTools: compare{' '}
                <code>tabindex</code>, <code>aria-controls</code>,{' '}
                <code>aria-labelledby</code>, and focus rings on the panel.
              </p>
            </ShadcnTabsContent>

            <ShadcnTabsContent value="actions" className="shadcn-tab-panel">
              <div className="tabs-demo-action">
                <p>
                  This panel has a focusable button to test <code>Tab</code>{' '}
                  order inside the generated tabs component.
                </p>
                <Button
                  variant="outline"
                  onClick={() =>
                    setShadcnTabNote('Activated button inside shadcn tab panel')
                  }
                >
                  Test panel button
                </Button>
                {shadcnTabNote ? (
                  <p className="status-note" role="status">
                    {shadcnTabNote}
                  </p>
                ) : null}
              </div>
            </ShadcnTabsContent>
          </ShadcnTabs>

          <div className="button-row">
            <Button
              variant="outline"
              onClick={() =>
                setShadcnTabNote('Focused control after shadcn tabs')
              }
            >
              Control after shadcn tabs
            </Button>
          </div>
        </section>
      </section>
    </main>
  )
}

export default App
