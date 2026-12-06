import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icons.jsx';

export default function Modal({
  title,
  subtitle,
  children,
  footer,
  onClose,
  size = 'md',
  initialFocus = true,
}) {
  const dialogRef = useRef(null);
  const titleId = useRef(`modal-title-${Math.random().toString(36).slice(2, 8)}`);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && onClose) onClose();
      if (event.key === 'Tab') {
        const root = dialogRef.current;
        if (!root) return;
        const focusables = root.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);

    if (initialFocus) {
      const timer = setTimeout(() => {
        const target = dialogRef.current?.querySelector('[data-autofocus]');
        if (target && typeof target.focus === 'function') {
          target.focus();
        } else {
          dialogRef.current?.focus();
        }
      }, 30);
      return () => {
        clearTimeout(timer);
        document.removeEventListener('keydown', onKeyDown);
        document.body.style.overflow = previous;
      };
    }

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [onClose, initialFocus]);

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && onClose) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className={`modal modal--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId.current : undefined}
        tabIndex={-1}
      >
        {(title || onClose) && (
          <div className="modal__head">
            <div>
              {title && (
                <h2 className="modal__title" id={titleId.current}>
                  {title}
                </h2>
              )}
              {subtitle && <p className="modal__subtitle">{subtitle}</p>}
            </div>
            {onClose && (
              <button
                type="button"
                className="icon-btn icon-btn--ghost"
                onClick={onClose}
                aria-label="Close"
              >
                <Icon name="close" size={20} />
              </button>
            )}
          </div>
        )}
        <div className="modal__body">{children}</div>
        {footer && <div className="modal__footer">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}
