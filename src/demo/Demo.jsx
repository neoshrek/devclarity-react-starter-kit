/**
 * devclarity.dev — Demo Page  (Tailwind v4)
 * Live demonstration of all 38 design standard components.
 */
import React, { useState } from 'react';
import { Button }            from '../components/ui/Button';
import { Input }             from '../components/ui/Input';
import { Modal }             from '../components/ui/Modal';
import { ConfirmModal }      from '../components/ui/ConfirmModal';
import { useToast }          from '../components/ui/Toast';
import { DataTable }         from '../components/ui/DataTable';
import { Skeleton, EmptyState, ErrorState, Avatar } from '../components/ui/StateComponents';
import { CopyButton, SensitiveField, BackToTop, SearchInput, Breadcrumb, SessionTimeoutWarning, ErrorPage } from '../components/ui/UtilComponents';
import { useUnsavedChanges, useFormValidation, useOptimistic } from '../hooks/index.js';
import { formatDate, formatCurrency, formatNumber, formatPercent, validators } from '../utils/index.js';

function Section({ title, decision, children }) {
  return (
    <section className="mb-10">
      <div className="flex items-baseline gap-3 mb-4 pb-2 border-b border-gray-200">
        <h2 className="m-0 text-lg font-semibold text-gray-900">{title}</h2>
        {decision && <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-400 font-medium">Decision {decision}</span>}
      </div>
      {children}
    </section>
  );
}

const USERS = Array.from({ length: 34 }, (_, i) => ({
  id: i + 1,
  name: ['Alice Johnson','Bob Martinez','Carol White','David Kim','Eva Rossi',
         'Frank Chen','Grace Okafor','Henry Dubois','Iris Patel','James Wilson'][i % 10],
  email: `user${i + 1}@example.com`,
  role:  ['Admin','Member','Viewer'][i % 3],
  status: i % 5 === 0 ? 'Inactive' : 'Active',
  joined: new Date(Date.now() - i * 8 * 24 * 3600 * 1000).toISOString(),
}));

export default function Demo() {
  const { toast } = useToast();
  const [showModal,    setShowModal]    = useState(false);
  const [showConfirm,  setShowConfirm]  = useState(false);
  const [showSession,  setShowSession]  = useState(false);
  const [show404,      setShow404]      = useState(false);
  const [show500,      setShow500]      = useState(false);
  const [skelVariant,  setSkelVariant]  = useState('card');
  const [showEmpty,    setShowEmpty]    = useState(false);
  const [showErrState, setShowErrState] = useState(false);

  const { markDirty, markClean, isDirty } = useUnsavedChanges();

  const form = useFormValidation({
    initialValues: { email: '', password: '', bio: '' },
    validators: {
      email:    validators.compose(validators.required('Email'), validators.email()),
      password: validators.compose(validators.required('Password'), validators.minLength(8)),
      bio:      validators.maxLength(120, 'Bio'),
    },
    onSubmit: async () => {
      await new Promise(r => setTimeout(r, 1200));
      toast.success('Form submitted!');
      form.reset();
    },
  });

  const { state: items, update } = useOptimistic([
    { id: 1, label: 'Fix login bug',    done: false },
    { id: 2, label: 'Add dark mode',    done: true  },
    { id: 3, label: 'Write unit tests', done: false },
  ]);

  async function toggleItem(item) {
    const next = items.map(i => i.id === item.id ? { ...i, done: !i.done } : i);
    try {
      await update(next, () => new Promise(r => setTimeout(r, 500)));
    } catch {
      toast.error('Failed to update. Changes reverted.');
    }
  }

  const columns = [
    { key: 'name', label: 'Name', render: (v) => (
      <div className="flex items-center gap-2"><Avatar name={v} size={28}/><span className="font-medium">{v}</span></div>
    )},
    { key: 'email',  label: 'Email' },
    { key: 'role',   label: 'Role'  },
    { key: 'status', label: 'Status', render: (v) => (
      <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${v === 'Active' ? 'bg-success-light text-success-text' : 'bg-gray-100 text-gray-400'}`}>{v}</span>
    )},
    { key: 'joined', label: 'Joined', render: (v) => formatDate(v, 'medium') },
  ];

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 pb-24">

      {/* Header */}
      <div className="mb-10 pb-6 border-b-4 border-brand-green">
        <span className="text-xs font-semibold text-brand-green uppercase tracking-widest">devclarity.dev</span>
        <h1 className="mt-1 mb-2 text-3xl font-bold text-brand-dark">React Starter Kit — Live Demo</h1>
        <p className="text-gray-500 m-0">All 38 design standards, implemented with Tailwind v4. Interact with each section below.</p>
      </div>

      <Section title="Breadcrumbs" decision="#12">
        <Breadcrumb items={[{ label: 'Dashboard', href: '#' }, { label: 'Projects', href: '#' }, { label: 'My App' }]} />
      </Section>

      <Section title="Buttons — loading & disabled" decision="#9, #19">
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => toast.success('Primary action done.')}>Primary</Button>
          <Button variant="secondary" onClick={() => toast.info('Secondary.')}>Secondary</Button>
          <Button variant="danger" onClick={() => toast.error('Danger.')}>Danger</Button>
          <Button variant="ghost" onClick={() => toast.warning('Ghost.')}>Ghost</Button>
          <Button loading loadingText="Saving...">Loading</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section title="Toast notifications" decision="#3">
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => toast.success('Changes saved.')}>Success</Button>
          <Button variant="secondary" onClick={() => toast.error('Failed to connect.')}>Error</Button>
          <Button variant="secondary" onClick={() => toast.warning('Trial expires in 3 days.')}>Warning</Button>
          <Button variant="secondary" onClick={() => toast.info('New version available.')}>Info</Button>
        </div>
      </Section>

      <Section title="Input — password toggle, validation, char limit" decision="#2, #7, #10">
        <div className="max-w-sm flex flex-col">
          <Input label="Email address" type="email" placeholder="you@example.com" required {...form.field('email')} />
          <Input label="Password" type="password" placeholder="Min 8 characters" required {...form.field('password')} />
          <Input label="Bio" placeholder="Tell us about yourself..." maxLength={120} hint="Shown on your public profile." {...form.field('bio')} />
          <Button type="submit" disabled={!form.isValid} loading={form.submitting} loadingText="Submitting..." onClick={form.handleSubmit}>
            Submit form
          </Button>
          <p className="text-xs text-gray-400 mt-2">Submit is disabled until all fields pass validation (Decision #8).</p>
        </div>
      </Section>

      <Section title="Unsaved changes warning" decision="#6">
        <div className="max-w-sm">
          <Input label="Project name" placeholder="Type something to mark dirty..."
            value={form.values.email}
            onChange={e => { form.setValue('email', e.target.value); markDirty(); }} />
          {isDirty && <p className="text-xs text-warning -mt-2 mb-3">● Unsaved changes — try navigating away</p>}
          <Button variant="secondary" onClick={() => { markClean(); toast.success('Saved!'); }}>Save changes</Button>
        </div>
      </Section>

      <Section title="Modal — focus trap, Esc to close, autofocus" decision="#5, #11, #21">
        <Button onClick={() => setShowModal(true)}>Open modal</Button>
        <Modal open={showModal} onClose={() => setShowModal(false)} title="Standard modal"
          footer={<><Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button><Button onClick={() => { setShowModal(false); toast.success('Confirmed.'); }}>Confirm</Button></>}>
          <p className="text-sm text-gray-500 leading-relaxed m-0">
            Focus is trapped inside. Press <kbd className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">Tab</kbd> to cycle controls, or <kbd className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">Esc</kbd> to close.
          </p>
        </Modal>
      </Section>

      <Section title="Confirm destructive action" decision="#34">
        <Button variant="danger" onClick={() => setShowConfirm(true)}>Delete project</Button>
        <ConfirmModal open={showConfirm} onClose={() => setShowConfirm(false)}
          onConfirm={() => { setShowConfirm(false); toast.error('Project deleted.'); }}
          title="Delete project?" description="This will permanently delete 'My App' and all its data. This cannot be undone."
          confirmLabel="Delete project" variant="danger" />
      </Section>

      <Section title="Skeleton loaders" decision="#15">
        <div className="flex gap-2 mb-4">
          {['card','table','text'].map(v => (
            <Button key={v} variant={skelVariant === v ? 'primary' : 'secondary'} onClick={() => setSkelVariant(v)}>{v}</Button>
          ))}
        </div>
        <div className="max-w-lg"><Skeleton variant={skelVariant} lines={4} /></div>
      </Section>

      <Section title="Empty & error states" decision="#16, #17">
        <div className="flex gap-3 mb-4">
          <Button variant="secondary" onClick={() => { setShowEmpty(v => !v); setShowErrState(false); }}>{showEmpty ? 'Hide' : 'Show'} empty state</Button>
          <Button variant="secondary" onClick={() => { setShowErrState(v => !v); setShowEmpty(false); }}>{showErrState ? 'Hide' : 'Show'} error state</Button>
        </div>
        {showEmpty    && <EmptyState title="No projects yet" description="Create your first project to get started." action={<Button onClick={() => toast.info('Create clicked.')}>Create project</Button>} />}
        {showErrState && <ErrorState onRetry={() => toast.info('Retrying...')} supportLink="#" />}
      </Section>

      <Section title="Avatar with initials fallback" decision="#30">
        <div className="flex gap-4 flex-wrap">
          {['Alice Johnson','Bob Martinez','Carol White','David Kim','Eva Rossi'].map(name => (
            <div key={name} className="flex flex-col items-center gap-1">
              <Avatar name={name} size={44} />
              <span className="text-xs text-gray-400">{name.split(' ')[0]}</span>
            </div>
          ))}
          <div className="flex flex-col items-center gap-1">
            <Avatar src="https://broken.example.com/img.jpg" name="Jane Doe" size={44} />
            <span className="text-xs text-gray-400">Broken src</span>
          </div>
        </div>
      </Section>

      <Section title="Copy to clipboard & sensitive data masking" decision="#4, #32">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3 flex-wrap">
            <code className="font-mono text-sm text-gray-600">npm install react react-dom</code>
            <CopyButton value="npm install react react-dom" />
          </div>
          <SensitiveField label="API Key" value="sk-dc-a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6" />
        </div>
      </Section>

      <Section title="Debounced search input" decision="#36">
        <SearchInput onSearch={v => v && toast.info(`Searching: "${v}"`)} placeholder="Search... (350ms debounce)" className="max-w-sm" />
        <p className="mt-2 text-xs text-gray-400">API call only fires 350ms after you stop typing.</p>
      </Section>

      <Section title="Optimistic UI updates" decision="#20">
        <div className="flex flex-col gap-2 max-w-sm">
          {items.map(item => (
            <div key={item.id} onClick={() => toggleItem(item)}
              className={`flex items-center gap-2.5 px-3 py-2.5 border rounded-md cursor-pointer transition-colors ${item.done ? 'bg-success-light border-success/30' : 'bg-white border-gray-200'}`}>
              <div className={`w-4 h-4 rounded shrink-0 border-2 flex items-center justify-center transition-colors ${item.done ? 'bg-success border-success' : 'border-gray-300'}`}>
                {item.done && <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>}
              </div>
              <span className={`text-sm ${item.done ? 'line-through text-gray-400' : 'text-gray-800'}`}>{item.label}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-gray-400">UI updates instantly. API fires in background. Rolls back on failure.</p>
      </Section>

      <Section title="Data table — sort, pagination, bulk actions" decision="#28, #29, #38">
        <DataTable columns={columns} data={USERS} pageSize={8} selectable
          bulkActions={[
            { label: 'Export CSV',  onClick: (r) => toast.info(`Exporting ${r.length} rows...`) },
            { label: 'Deactivate', variant: 'danger', onClick: (r) => toast.warning(`Deactivating ${r.length} users.`) },
          ]}
          emptyTitle="No users found" emptyDescription="Try adjusting your search or filters." />
      </Section>

      <Section title="Date & number formatters" decision="#27, #31">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            ['Medium date',    formatDate(new Date(), 'medium')],
            ['Relative time',  formatDate(new Date(Date.now() - 3*3600000), 'relative')],
            ['Currency CAD',   formatCurrency(4999.99, 'CAD')],
            ['Currency USD',   formatCurrency(4999.99, 'USD')],
            ['Large number',   formatNumber(1234567)],
            ['Percentage',     formatPercent(87.5)],
          ].map(([label, value]) => (
            <div key={label} className="bg-gray-50 border border-gray-200 rounded-lg p-3">
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1 m-0">{label}</p>
              <p className="font-semibold text-gray-900 font-mono m-0">{value}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Session timeout warning" decision="#33">
        <Button variant="secondary" onClick={() => setShowSession(v => !v)}>
          {showSession ? 'Hide' : 'Simulate'} session expiry warning
        </Button>
        {showSession && (
          <SessionTimeoutWarning tokenExpiresAt={new Date(Date.now() + 90 * 1000)} warningAtSeconds={120}
            onExtend={() => { setShowSession(false); toast.success('Session extended.'); }}
            onLogout={() => { setShowSession(false); toast.info('Logged out.'); }} />
        )}
      </Section>

      <Section title="Error pages (404 / 500)" decision="#18">
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setShow404(true)}>Preview 404</Button>
          <Button variant="secondary" onClick={() => setShow500(true)}>Preview 500</Button>
        </div>
        <Modal open={show404} onClose={() => setShow404(false)} title="404 Page preview"><ErrorPage code={404} homeHref="#"/></Modal>
        <Modal open={show500} onClose={() => setShow500(false)} title="500 Page preview"><ErrorPage code={500} homeHref="#" onRetry={() => { setShow500(false); toast.info('Retrying...'); }}/></Modal>
      </Section>

      <div className="mt-12 pt-6 border-t border-gray-200 text-center">
        <p className="text-sm text-gray-400 m-0">
          Built by <a href="https://devclarity.dev" target="_blank" rel="noopener noreferrer" className="text-brand-green font-medium no-underline hover:underline">devclarity.dev</a>
          {' '}— fractional CTO consulting for growing software teams.
        </p>
      </div>

      <BackToTop />
    </div>
  );
}
