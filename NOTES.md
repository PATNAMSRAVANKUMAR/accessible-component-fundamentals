# FlyRank FE-05: Accessible Component Fundamentals — Notes

## 1. Project Overview

The goal of this assignment was to learn how accessible UI components actually work under the hood before relying on a UI library. In the `playground/` project (React 19, TypeScript 7, and Vite 8), I built three core interactive patterns from scratch following the W3C ARIA Authoring Practices Guide (APG)—a **modal dialog**, **tabs**, and a **disclosure**—without component libraries or `any` types.

After testing those manual components with the keyboard, I installed **shadcn/ui** (`base-nova` preset, which wraps `@base-ui/react`) and added its generated `Dialog` and `Tabs` components in a separate section of the playground. Keeping both versions side by side allowed me to compare my own code directly against the generated source and the underlying `@base-ui/react` primitives.

## 2. Manual Components

All three manual components live in `playground/src/components/` and include explicit `:focus-visible` outlines using `--manual-accent`.

### Modal Dialog (`playground/src/components/Modal.tsx`)
- Renders into `document.body` using `createPortal` so parent layout/overflow rules do not clip the overlay.
- Uses `role="dialog"`, `aria-modal="true"`, `aria-labelledby` (pointing to an `<h2>` title), and optional `aria-describedby` with unique IDs from `useId()`.
- Moves focus into the dialog when opened (preferring `initialFocusRef`, then the first focusable child, then the dialog container itself with `tabIndex={-1}`).
- Traps `Tab` and `Shift+Tab` inside visible, non-disabled, non-`inert` focusable elements found inside the dialog.
- Closes on `Escape`, backdrop click, or the close button (`aria-label="Close dialog"` with `×` marked `aria-hidden="true"`).
- Saves `document.activeElement` before opening and restores focus to that element when closed (if it is still connected to the DOM).
- Stores `onClose` in a ref (`onCloseRef`) so parent state updates while typing inside the dialog do not re-run the open/close effect and reset focus.
- Locks background scrolling via `document.body.style.overflow = 'hidden'` while open.

### Tabs (`playground/src/components/Tabs.tsx`)
- Implements `role="tablist"` (`aria-label`, `aria-orientation="horizontal"`), `role="tab"`, and `role="tabpanel"`.
- Connects every tab and panel both ways with `useId()`-prefixed IDs (`aria-controls` on each tab, `aria-labelledby` on each panel).
- Uses roving `tabIndex`: only the active tab has `tabIndex={0}` and inactive tabs have `tabIndex={-1}`, so pressing `Tab` skips unselected tabs and moves into the active panel.
- Implements **automatic activation**: `ArrowRight`, `ArrowLeft` (wrapping around), `Home`, and `End` move focus to the target enabled tab and activate it immediately, skipping disabled tabs.
- Keeps inactive panels in the DOM with `hidden={!isSelected}` so `aria-controls` always points to a valid element ID.

### Disclosure (`playground/src/components/Disclosure.tsx`)
- Uses a native `<button type="button">` so keyboard activation with `Enter` and `Space` works automatically without custom `onKeyDown` handlers.
- Generates a unique panel ID via `useId()`, connects the trigger with `aria-controls={panelId}`, and exposes state via `aria-expanded={isExpanded}`.
- Uses `hidden={!isExpanded}` on the panel so collapsed content is hidden visually, from screen readers, and from the `Tab` order.
- Marks the decorative chevron SVG with `aria-hidden="true"` and respects `prefers-reduced-motion` in `Disclosure.css`.

## 3. shadcn/ui Comparison

Running `npx shadcn@latest init` (`base-nova` preset) and adding `dialog` and `tabs` generated thin wrapper files in `playground/src/components/ui/`:

- **`dialog.tsx`**: wraps `@base-ui/react/dialog` (`Root`, `Trigger`, `Portal`, `Backdrop`, `Popup`, `Close`, `Title`, `Description`). It handles Tailwind styling, layout helpers (`DialogHeader`, `DialogFooter`), and an `sr-only` `"Close"` label on the icon button. All focus trapping, dismissal, scroll locking, and ARIA wiring live inside `@base-ui/react/dialog`.
- **`tabs.tsx`**: wraps `@base-ui/react/tabs` (`Root`, `List`, `Tab`, `Panel`). It defines visual variants (`default`, `line`) with `class-variance-authority` and delegates roles, IDs, roving focus, and keyboard navigation to `@base-ui/react/tabs`.

One important takeaway from inspecting the generated files is that **shadcn/ui itself does not implement accessibility logic directly** in `src/components/ui/*.tsx`—it owns the styling and composition API, while the underlying primitive library (`@base-ui/react` in this preset) owns the state machine, DOM coordination, and ARIA behavior.

Because this assignment only asked for shadcn `Dialog` and `Tabs`, `Disclosure.tsx` remains solely as a manual component for comparison.

## 4. Concrete Gaps Found (Verified in Source Code)

After inspecting my manual components alongside `ui/dialog.tsx`, `ui/tabs.tsx`, and the installed `@base-ui/react` implementation in `playground/node_modules/@base-ui/react/`, I found these real gaps:

### Gap 1: Background content is not marked `aria-hidden` when the manual modal opens
- **In my `Modal.tsx`:** I set `aria-modal="true"` on the dialog container (line 146) and trapped `Tab`/`Shift+Tab` via `keydown` (lines 89–116), but I never hide outside elements from the accessibility tree while the modal is open. On assistive technologies that do not strictly enforce `aria-modal="true"` (for example, during virtual-cursor reading), users can still reach page content behind the dialog.
- **In shadcn / `@base-ui/react/dialog`:** `DialogPopup.mjs` (lines 81–90) wraps the dialog inside `<FloatingFocusManager modal={modal !== false} ...>`. In `FloatingFocusManager.mjs` (lines 370–375), opening a modal calls `markOthers(insideElements, { ariaHidden: modal || isUntrappedTypeableCombobox })`, actively hiding outside elements from screen readers while the dialog is open and restoring them on close.

### Gap 2: No nested-dialog coordination or safe scroll lock in the manual modal
- **In my `Modal.tsx`:** Every open modal attaches its own global `document.addEventListener('keydown', handleKeyDown)` listener (line 118) and directly overwrites/restores `document.body.style.overflow` (lines 68–69, 122). If two modals are open at once, pressing `Escape` is not coordinated to close only the topmost modal, and closing one modal can restore `overflow` while the other modal is still open. It also uses a basic `event.target === event.currentTarget` backdrop check rather than distinguishing primary mouse button vs. multi-touch gestures.
- **In shadcn / `@base-ui/react/dialog`:** `useDialogRoot.mjs` tracks nested open dialogs (`ownNestedOpenDialogs` and `isTopmost = ownNestedOpenDialogs === 0`, lines 19–21), passes `escapeKey: isTopmost` to `useDismiss` (line 71), filters outside presses to left-click (`button === 0`) or single-finger touch (`touches` / `changedTouches`, lines 39–52), and uses a dedicated `useScrollLock(open && modal === true, popupElement)` hook (line 73) instead of overwriting `document.body.style.overflow` directly.

### Gap 3: Manual `Tabs.tsx` keeps inactive panels at `tabIndex={0}` and only supports horizontal automatic activation
- **In my `Tabs.tsx`:** Every `tabpanel` keeps `tabIndex={0}` even when hidden (line 161), relying solely on `hidden={!isSelected}`. It also supports only uncontrolled state (`defaultActiveId`), hardcodes `aria-orientation="horizontal"` (line 129), hardcodes `ArrowLeft`/`ArrowRight` (lines 83–92), and always activates tabs automatically on focus.
- **In shadcn / `@base-ui/react/tabs`:** `TabsPanel.mjs` sets `tabIndex: open ? 0 : -1` and `inert: inertValue(!open)` (lines 71–72) and unmounts inactive panels by default unless `keepMounted` is enabled. `TabsRoot.mjs` supports both controlled and uncontrolled state via `useControlled`, and `TabsList.mjs` defaults `activateOnFocus = false` (line 21) so callers can choose manual or automatic activation as well as `loopFocus` and `orientation`.

### Bonus observation: Small gaps inside the generated shadcn wrappers themselves
Inspecting the generated wrapper files also revealed that generated code is not automatically flawless:
- In `playground/src/components/ui/tabs.tsx` (lines 5–19), `Tabs` destructures `orientation = "horizontal"` and sets `data-orientation={orientation}` without forwarding `orientation` to `<TabsPrimitive.Root>`. Passing `orientation="vertical"` would change styling hooks without updating `@base-ui/react`'s `aria-orientation` or arrow-key behavior.
- Both `DialogContent` (`ui/dialog.tsx`, line 54) and `TabsContent` (`ui/tabs.tsx`, line 73) apply `outline-none` without a `focus-visible:` outline class, so if the dialog container or panel itself receives keyboard focus, the visible focus ring is weaker/missing compared to the manual components.

## 5. What I Learned

- **ARIA roles and relationships are contracts, not magic:** Adding `role="dialog"` or `role="tablist"` tells screen readers *what* an element is, not *how* to behave. Connecting IDs properly (`aria-labelledby`, `aria-describedby`, `aria-controls`, `aria-expanded`) with `useId()` is essential so relationships stay valid and unique when components appear multiple times.
- **Native HTML saves code and bugs:** Building `Disclosure.tsx` with a native `<button type="button">` gave me focusability, button semantics, and `Enter`/`Space` handling with zero custom keydown code.
- **Keyboard patterns differ by component:** Modals trap `Tab`/`Shift+Tab` and restore focus on `Escape`. Tabs use roving `tabIndex` so only the active tab is in the `Tab` order while arrow keys, `Home`, and `End` move across tabs. Disclosures simply toggle with `Enter`/`Space` and skip collapsed content with `hidden`.
- **Focus management has subtle edge cases:** Keeping `onClose` in a ref prevented typing inside the modal from resetting focus on re-render. Checking `isConnected` before restoring focus prevents errors if the trigger disappears. And inspecting `@base-ui/react` showed how much extra work production primitives do for `aria-hidden`/`inert`, nested overlays, and scroll locking.
- **Visible focus matters:** `:focus-visible` outlines make keyboard testing immediately obvious and ensure keyboard users never lose track of where they are. Comparing against `ui/dialog.tsx` and `ui/tabs.tsx` also reminded me to always test and inspect generated wrapper code instead of assuming defaults are complete.

## 6. Conclusion

Building the modal dialog, tabs, and disclosure from scratch gave me a practical understanding of the W3C ARIA patterns, keyboard interactions, and focus management rules that accessibility depends on. Comparing my implementations against shadcn/ui's generated components and `@base-ui/react`'s underlying primitives highlighted real edge cases my manual code missed—such as marking background content `aria-hidden`, coordinating nested dialogs with safe scroll locking, and tightening inactive tab panel attributes—while also confirming that generated wrapper code still deserves manual inspection and keyboard testing.
