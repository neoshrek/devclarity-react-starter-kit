# devclarity React Starter Kit

**38 web app design standards, implemented as ready-to-use React components.**

Built by [devclarity.dev](https://devclarity.dev) — fractional CTO consulting and technical leadership.

---

## What's in this kit

Every component, hook, and utility directly implements one or more of the 38 design decisions in the *Web App Design Standards* document. Nothing is decorative — every file earns its place.

| Layer | File | Decisions |
|---|---|---|
| Styles | `theme.css` | #1 Fixed CSS theme, #24 Contrast, #25 Touch targets |
| Styles | `print.css` | #38 Print/export styles |
| Component | `Button.jsx` | #9 Loading state, #19 Disabled styling |
| Component | `Input.jsx` | #2 Password toggle, #7 Inline validation, #10 Char limits |
| Component | `Toast.jsx` | #3 Toast notifications |
| Component | `Modal.jsx` | #5 Standard modals, #11 Autofocus, #21 Keyboard nav, #23 ARIA |
| Component | `ConfirmModal.jsx` | #34 Destructive action confirmation |
| Component | `StateComponents.jsx` | #15 Skeletons, #16 Empty states, #17 Error states, #30 Avatar |
| Component | `DataTable.jsx` | #28 Sorting, #29 Pagination, #38 Bulk actions |
| Component | `UtilComponents.jsx` | #4 Copy, #13 Back-to-top, #32 Sensitive data, #33 Session timeout, #36 Debounced search, #37 Lazy images, #12 Breadcrumbs, #18 Error pages |
| Hooks | `hooks/index.js` | #6 Unsaved changes, #20 Optimistic UI, #7 Form validation |
| Utils | `utils/index.js` | #27 Date formatting, #31 Number/currency formatting, #7 Validators |

---

## Tech stack

- **React 18** — component library
- **Tailwind CSS v4** — utility-first CSS, CSS-first config (no `tailwind.config.js`)
- **Vite 5** — dev server and build tool
- No other runtime dependencies

> **Tailwind v4 note:** Configuration lives entirely in `src/styles/theme.css` via `@theme { }`. No `tailwind.config.js` or PostCSS config needed. Brand colours defined in `@theme` automatically become utility classes (`bg-brand-green`, `text-brand-green`, etc.).

---

## Running locally

Clone the repo and have the demo running in under two minutes.

**Requirements:** Node.js 18 or higher. Check with `node -v`.

> ⚠️ **Do not open `index.html` by double-clicking it.** Browsers block ES module imports over the `file://` protocol — the page will be blank. You must use the dev server below. This is standard behaviour for all Vite/React projects.

```bash
# 1. Unzip and enter the project
cd devclarity-react-starter-kit

# 2. Install dependencies
#    React 18 + Vite 6 + Tailwind v4 — that's it
npm install

# 3. Start the dev server
npm run dev
```

Open **http://localhost:5173** in your browser — the demo page shows every component live and interactive.

**Other commands:**

```bash
npm run build    # Production build → dist/
npm run preview  # Preview the production build locally
```

---

## Customising the theme

Everything lives in `src/styles/theme.css` — one file to rule them all. Change your brand colours once and every component updates:

```css
@theme {
  --color-brand-green: #2D6A4F;  /* Primary buttons, links, focus rings */
  --color-brand-dark:  #1C2B3A;  /* Nav header, back-to-top */
  --color-brand-gold:  #C9A84C;  /* Accent details */
}
```

Because this is Tailwind v4, those `--color-*` variables immediately become available as utility classes: `bg-brand-green`, `text-brand-green`, `border-brand-green`, etc. No config rebuild required.

---

## Using in your own project

### 1. Copy the `src/` folder into your project

No package to install. Drop the files in and import what you need.

### 2. Import the theme

```javascript
// In your app entry point (main.jsx / _app.jsx / layout.jsx)
import './styles/theme.css';
import './styles/print.css';
```

### 3. Wrap your app with ToastProvider

```jsx
import { ToastProvider } from './components/ui';

function App() {
  return (
    <ToastProvider>
      <YourApp />
    </ToastProvider>
  );
}
```

### 4. Use components

```jsx
import {
  Button, Input, Modal, ConfirmModal,
  useToast, DataTable, Skeleton,
  EmptyState, ErrorState, Avatar,
  CopyButton, SensitiveField, BackToTop,
  SearchInput, Breadcrumb, SessionTimeoutWarning,
  ErrorPage,
} from './components/ui';

import {
  useUnsavedChanges,
  useDebounce,
  useOptimistic,
  useFormValidation,
} from './hooks';

import {
  formatDate,
  formatCurrency,
  formatNumber,
  formatPercent,
  validators,
} from './utils';
```

---

## Component examples

### Button with loading state

```jsx
const [saving, setSaving] = useState(false);

async function handleSave() {
  setSaving(true);
  await api.save(data);
  setSaving(false);
  toast.success('Changes saved.');
}

<Button loading={saving} loadingText="Saving..." onClick={handleSave}>
  Save changes
</Button>
```

### Input with validation

```jsx
<Input
  label="Email address"
  type="email"
  value={email}
  onChange={e => setEmail(e.target.value)}
  validate={validators.email()}
  required
/>

<Input
  label="Password"
  type="password"         // Eye toggle is automatic
  value={password}
  onChange={e => setPassword(e.target.value)}
  validate={validators.passwordStrength()}
  required
/>
```

### Form with full validation

```jsx
const form = useFormValidation({
  initialValues: { email: '', password: '' },
  validators: {
    email:    validators.compose(validators.required('Email'), validators.email()),
    password: validators.compose(validators.required('Password'), validators.passwordStrength()),
  },
  onSubmit: async (values) => {
    await api.login(values);
    toast.success('Logged in!');
  },
});

<Input label="Email" type="email" {...form.field('email')} />
<Input label="Password" type="password" {...form.field('password')} />
<Button
  type="submit"
  disabled={!form.isValid}          // Decision #8: Disabled until valid
  loading={form.submitting}
  onClick={form.handleSubmit}
>
  Log in
</Button>
```

### Toast notifications

```jsx
const { toast } = useToast();

toast.success('Profile updated.');
toast.error('Failed to save. Please try again.');
toast.warning('Your trial expires in 3 days.');
toast.info('A new version is available.');
```

### Confirm destructive action

```jsx
const [showDelete, setShowDelete] = useState(false);

<Button variant="danger" onClick={() => setShowDelete(true)}>Delete</Button>

<ConfirmModal
  open={showDelete}
  onClose={() => setShowDelete(false)}
  onConfirm={handleDelete}
  title="Delete project?"
  description="This will permanently delete 'My App' and all its data. This cannot be undone."
  confirmLabel="Delete project"
  variant="danger"
  // For critical actions, require the user to type the resource name:
  // requireTyping="My App"
/>
```

### Data table with sorting, pagination, bulk actions

```jsx
const columns = [
  { key: 'name',   label: 'Name' },
  { key: 'email',  label: 'Email' },
  { key: 'status', label: 'Status', render: (v) => <StatusBadge value={v} /> },
  { key: 'joined', label: 'Joined', render: (v) => formatDate(v, 'medium') },
];

<DataTable
  columns={columns}
  data={users}
  pageSize={20}
  selectable
  bulkActions={[
    { label: 'Export selected', onClick: (rows) => exportCSV(rows) },
    { label: 'Delete selected', variant: 'danger', onClick: (rows) => bulkDelete(rows) },
  ]}
  emptyTitle="No users yet"
  emptyDescription="Users will appear here once they sign up."
/>
```

### Unsaved changes warning

```jsx
const { markDirty, markClean, isDirty } = useUnsavedChanges();

<Input
  label="Project name"
  value={name}
  onChange={e => { setName(e.target.value); markDirty(); }}
/>

<Button onClick={async () => { await save(); markClean(); }}>Save</Button>
{isDirty && <p style={{ color: 'var(--color-warning)' }}>Unsaved changes</p>}
```

### Optimistic UI update

```jsx
const { state: items, update } = useOptimistic(initialItems);
const { toast } = useToast();

async function toggleItem(id) {
  const optimistic = items.map(i => i.id === id ? { ...i, done: !i.done } : i);
  try {
    await update(optimistic, () => api.toggle(id));
  } catch {
    toast.error('Failed to update. Changes reverted.');
  }
}
```

### Session timeout warning

```jsx
<SessionTimeoutWarning
  tokenExpiresAt={session.expiresAt}   // Date or ms timestamp
  warningAtSeconds={120}               // Show warning 2 min before expiry
  onExtend={() => api.refreshToken()}
  onLogout={() => router.push('/logout')}
/>
```

### Formatters

```jsx
formatDate(user.createdAt, 'medium')   // "Mar 19, 2026"
formatDate(user.createdAt, 'relative') // "2 hours ago"
formatCurrency(4999.99, 'CAD')         // "CA$4,999.99"
formatNumber(1234567)                  // "1,234,567"
formatPercent(87.5)                    // "87.5%"
formatFileSize(2048000)                // "2.0 MB"
```

---

## Customising the theme

All design tokens live in `theme.css`. Change them once and the whole app updates:

```css
:root {
  --color-brand-green: #2D6A4F;   /* Primary action colour */
  --color-brand-dark:  #1C2B3A;   /* Headers, nav */
  --color-brand-gold:  #C9A84C;   /* Accents */
  /* ... see theme.css for full list */
}
```

---

## Standards coverage

| # | Decision | Covered by |
|---|---|---|
| 1 | Fixed CSS theme | `theme.css` |
| 2 | Password show/hide | `Input.jsx` |
| 3 | Toast notifications | `Toast.jsx` |
| 4 | Copy-to-clipboard feedback | `UtilComponents.jsx → CopyButton` |
| 5 | Standard modals | `Modal.jsx` |
| 6 | Unsaved changes warning | `hooks → useUnsavedChanges` |
| 7 | Inline field validation | `Input.jsx`, `hooks → useFormValidation` |
| 8 | Disabled submit until valid | `hooks → useFormValidation.isValid` |
| 9 | Button loading state | `Button.jsx` |
| 10 | Input character limits | `Input.jsx` |
| 11 | Autofocus on modal open | `Modal.jsx` |
| 12 | Breadcrumbs | `UtilComponents.jsx → Breadcrumb` |
| 13 | Back-to-top | `UtilComponents.jsx → BackToTop` |
| 14 | Consistent icon set | Inline SVGs throughout |
| 15 | Skeleton loaders | `StateComponents.jsx → Skeleton` |
| 16 | Empty states | `StateComponents.jsx → EmptyState` |
| 17 | Error states with recovery | `StateComponents.jsx → ErrorState` |
| 18 | 404/500 error pages | `UtilComponents.jsx → ErrorPage` |
| 19 | Disabled state styling | `Button.jsx`, `Input.jsx` |
| 20 | Optimistic UI updates | `hooks → useOptimistic` |
| 21 | Keyboard navigation | `Modal.jsx` (focus trap, Escape) |
| 22 | Focus ring visibility | `theme.css` (:focus-visible) |
| 23 | ARIA labels | All interactive components |
| 24 | Colour contrast ratio | `theme.css` (4.5:1+ enforced in palette) |
| 25 | Mobile touch targets | `theme.css` (--touch-target: 44px) |
| 26 | Responsive design | `theme.css` base styles |
| 27 | Consistent date/time format | `utils → formatDate, formatDateTime` |
| 28 | Table column sorting | `DataTable.jsx` |
| 29 | Pagination | `DataTable.jsx` |
| 30 | Avatar/initials fallback | `StateComponents.jsx → Avatar` |
| 31 | Consistent number formatting | `utils → formatNumber, formatCurrency, formatPercent` |
| 32 | Sensitive data masking | `UtilComponents.jsx → SensitiveField` |
| 33 | Session timeout warning | `UtilComponents.jsx → SessionTimeoutWarning` |
| 34 | Confirmation for destructive actions | `ConfirmModal.jsx` |
| 35 | Fixed CSS theme (reiterated) | `theme.css` |
| 36 | Search debouncing | `UtilComponents.jsx → SearchInput`, `hooks → useDebounce` |
| 37 | Image lazy loading | `UtilComponents.jsx → LazyImage` |
| 38 | Bulk actions on tables | `DataTable.jsx` |

---

## Licence

Free to use in personal and commercial projects. Attribution appreciated but not required.

Built by [devclarity.dev](https://devclarity.dev) — fractional CTO consulting for growing software teams.
