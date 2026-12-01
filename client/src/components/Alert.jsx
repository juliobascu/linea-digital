import { useEffect } from 'react';
import './Alert.css';

const Alert = ({ message, type = 'info', onClose, show = true }) => {
  useEffect(() => {
    if (show) {
      // Auto-cerrar después de 5 segundos si es un mensaje informativo
      if (type === 'info' || type === 'success') {
        const timer = setTimeout(() => {
          if (onClose) onClose();
        }, 5000);
        return () => clearTimeout(timer);
      }
    }
  }, [show, type, onClose]);

  if (!show) return null;

  const icons = {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️'
  };

  const alertType = type || 'info';

  if (!message) return null;

  return (
    <div className="alert-overlay" onClick={onClose}>
      <div className={`alert-modal alert-${alertType}`} onClick={(e) => e.stopPropagation()}>
        <div className="alert-icon">{icons[alertType]}</div>
        <div className="alert-content">
          <h3 className="alert-title">
            {alertType === 'warning' ? 'Suscripción Requerida' :
             alertType === 'error' ? 'Error' :
             alertType === 'success' ? 'Éxito' : 'Información'}
          </h3>
          <p className="alert-message" style={{ whiteSpace: 'pre-line' }}>{message}</p>
        </div>
        <button className="alert-button" onClick={onClose}>
          Aceptar
        </button>
      </div>
    </div>
  );
};

export default Alert;
