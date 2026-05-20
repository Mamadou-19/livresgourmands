// src/components/ui/AlertMessage.js
import React from 'react';

/**
 * Affiche un message d'alerte Bootstrap accessible.
 * @param {string}  type    - 'danger' | 'success' | 'warning' | 'info'
 * @param {string}  message - Texte du message
 * @param {boolean} dismissible - Avec bouton de fermeture
 * @param {Function} onClose  - Callback fermeture
 */
export default function AlertMessage({ type = 'danger', message, dismissible = false, onClose }) {
  if (!message) return null;

  const icons = {
    danger:  '❌',
    success: '✅',
    warning: '⚠️',
    info:    'ℹ️',
  };

  return (
    <div
      className={`alert alert-${type} d-flex align-items-start gap-2 ${dismissible ? 'alert-dismissible' : ''}`}
      role="alert"
      aria-live="assertive"
    >
      <span aria-hidden="true">{icons[type]}</span>
      <span>{message}</span>
      {dismissible && onClose && (
        <button
          type="button"
          className="btn-close ms-auto"
          onClick={onClose}
          aria-label="Fermer le message"
        />
      )}
    </div>
  );
}
