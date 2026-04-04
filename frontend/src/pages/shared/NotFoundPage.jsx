import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center"
      style={{ background: '#F0EDE8' }}
    >
      {/* Number */}
      <p
        className="font-mono font-medium text-[120px] leading-none mb-4"
        style={{ color: '#EDE9E4', letterSpacing: '-4px' }}
      >
        404
      </p>

      {/* Accent line */}
      <div style={{ width: 32, height: 2, background: '#5B8DB8', marginBottom: 20 }} />

      <p className="text-xs font-semibold uppercase tracking-[2px] text-issatso-navy mb-2">
        Page introuvable
      </p>
      <p className="text-xs text-issatso-muted mb-8">
        La page que vous cherchez n'existe pas ou a été déplacée.
      </p>
      <Button variant="secondary" onClick={() => navigate(-1)}>
        ← Retour
      </Button>
    </div>
  );
};

export default NotFoundPage;