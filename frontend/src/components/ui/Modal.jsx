import React, { useEffect } from 'react';
import { FiX } from 'react-icons/fi';

const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  const maxWidths = { sm: '420px', md: '540px', lg: '680px', xl: '860px' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0"
        style={{ background: 'rgba(27,45,66,0.55)' }}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className="relative bg-white w-full max-h-[90vh] overflow-y-auto"
        style={{
          maxWidth: maxWidths[size],
          boxShadow: '0 24px 64px -12px rgba(27,45,66,0.3)',
          borderRadius: 0,
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-7 py-5"
          style={{ borderBottom: '1px solid #EDE9E4' }}
        >
          <div className="flex items-center gap-3">
            <div style={{ width: 2, height: 16, background: '#5B8DB8' }} />
            <h2 className="text-xs font-semibold uppercase tracking-[1.5px] text-issatso-navy">
              {title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-issatso-muted hover:text-issatso-navy transition-colors"
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-7 py-6">{children}</div>
      </div>
    </div>
  );
};

export default Modal;