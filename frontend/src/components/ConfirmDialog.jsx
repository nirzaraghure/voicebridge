import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import Modal from './Modal.jsx';

export default function ConfirmDialog({
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  tone = 'danger',
}) {
  const { t } = useApp();

  return (
    <Modal
      title={title || t('confirm.title')}
      onClose={onCancel}
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            {cancelLabel || t('confirm.cancel')}
          </button>
          <button
            type="button"
            className={`btn ${tone === 'danger' ? 'btn--danger' : 'btn--primary'}`}
            onClick={onConfirm}
            data-autofocus
          >
            {confirmLabel || t('confirm.delete')}
          </button>
        </>
      }
    >
      <p className="confirm-text">{message}</p>
    </Modal>
  );
}
