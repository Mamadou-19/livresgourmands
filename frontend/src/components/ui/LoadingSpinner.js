// src/components/ui/LoadingSpinner.js
import React from 'react';

export default function LoadingSpinner({ text = 'Chargement…', fullPage = false }) {
  const inner = (
    <div className="text-center py-5" role="status" aria-live="polite">
      <div className="spinner-border text-warning" style={{ width: '3rem', height: '3rem' }} aria-hidden="true" />
      <p className="mt-3 text-muted">{text}</p>
    </div>
  );

  if (fullPage) {
    return (
      <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '60vh' }}>
        {inner}
      </div>
    );
  }
  return inner;
}
