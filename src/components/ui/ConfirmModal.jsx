/**
 * devclarity.dev — ConfirmModal  (Tailwind v4)
 * Decision #34: Confirmation for destructive actions.
 */
import React, { useState } from 'react';
import { Modal }   from './Modal';
import { Button }  from './Button';

export function ConfirmModal({
  open, onClose, onConfirm, title, description,
  confirmLabel = 'Confirm', cancelLabel = 'Cancel',
  variant = 'danger', requireTyping, loading = false,
}) {
  const [typed, setTyped] = useState('');
  const canConfirm = requireTyping ? typed === requireTyping : true;

  function handleClose() { setTyped(''); onClose(); }

  return (
    <Modal open={open} onClose={handleClose} title={title} size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={handleClose} disabled={loading}>{cancelLabel}</Button>
          <Button variant={variant} onClick={onConfirm} disabled={!canConfirm}
            loading={loading} loadingText="Please wait...">{confirmLabel}</Button>
        </>
      }>
      {description && (
        <p className="text-sm text-gray-500 leading-relaxed mb-4">{description}</p>
      )}
      {requireTyping && (
        <div>
          <p className="text-xs text-gray-500 mb-1.5">
            Type <strong className="font-mono">{requireTyping}</strong> to confirm:
          </p>
          <input type="text" value={typed} onChange={e => setTyped(e.target.value)}
            placeholder={requireTyping} autoFocus
            className="w-full px-3 py-2 border-[1.5px] border-gray-300 rounded-md font-mono text-sm text-gray-900 bg-white outline-none focus:border-brand-green min-h-0" />
        </div>
      )}
    </Modal>
  );
}

export default ConfirmModal;
