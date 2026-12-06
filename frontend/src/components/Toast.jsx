import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import Icon from './Icons.jsx';

export default function Toast() {
  const { toast } = useApp();
  if (!toast.state) return null;

  return (
    <div className="toast-wrap" aria-live="polite" aria-atomic="true">
      <div className="toast" key={toast.state.id} role="status">
        <span className="toast__icon">
          <Icon name="check" size={16} strokeWidth={2.4} />
        </span>
        <span>{toast.state.message}</span>
        <button
          type="button"
          className="toast__close"
          onClick={toast.clear}
          aria-label="Dismiss notification"
        >
          <Icon name="close" size={14} />
        </button>
      </div>
    </div>
  );
}
