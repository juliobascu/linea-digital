import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { rateMenu } from '../utils/api';
import { getServerUrl } from '../utils/apiConfig';
import './MenuModal.css';

const MenuModal = ({ menu, onClose, onUpdate }) => {
  const { user } = useAuth();
  const [userRating, setUserRating] = useState(null);
  const [ratingLoading, setRatingLoading] = useState(false);

  const formatMenuDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-CL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'America/Santiago'
    }).format(date);
  };

  // Encontrar la calificación del usuario actual si existe
  const existingRating = menu.rating.ratings.find(
    (r) => r.userId?._id === user?.id || r.userId === user?.id
  );

  useEffect(() => {
    if (existingRating) {
      setUserRating(existingRating.stars);
    }
  }, [existingRating]);

  const handleRate = async (stars) => {
    if (!user) {
      alert('Debes iniciar sesión para calificar');
      return;
    }

    setRatingLoading(true);
    try {
      const response = await rateMenu(menu._id, stars);
      setUserRating(stars);
      if (onUpdate) onUpdate(); // Recargar menús para actualizar rating
    } catch (error) {
      console.error('Error al calificar:', error);
      alert(error.response?.data?.message || 'Error al calificar el menú');
    } finally {
      setRatingLoading(false);
    }
  };

  const renderStars = (rating, interactive = false) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <div className={`stars ${interactive ? 'interactive' : ''}`}>
        {[...Array(5)].map((_, i) => {
          const starValue = i + 1;
          let starClass = 'star';
          if (starValue <= fullStars) starClass += ' full';
          else if (starValue === fullStars + 1 && hasHalfStar) starClass += ' half';
          else starClass += ' empty';

          return (
            <button
              key={i}
              className={starClass}
              onClick={interactive ? () => handleRate(starValue) : undefined}
              disabled={!interactive || ratingLoading}
              type="button"
            >
              {starValue <= fullStars ? '⭐' : starValue === fullStars + 1 && hasHalfStar ? '⭐' : '☆'}
            </button>
          );
        })}
        <span className="rating-text">
          {rating > 0 ? rating.toFixed(1) : 'Sin calificar'} ({menu.rating.count} {menu.rating.count === 1 ? 'calificación' : 'calificaciones'})
        </span>
      </div>
    );
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>

        <div className="modal-image">
          <div className="modal-created-date">
            📅 Creado: {formatMenuDate(menu.createdAt)}
          </div>
          <img 
            src={menu.photo?.startsWith('http') ? menu.photo : `${getServerUrl()}${menu.photo}`} 
            alt={menu.userId?.businessName || 'Menú'} 
          />
        </div>

        <div className="modal-body">
          <h2 className="modal-title">{menu.userId?.businessName || 'Negocio'}</h2>

          {menu.description && (
            <p className="modal-description">{menu.description}</p>
          )}

          <div className="modal-section">
            <h3>📋 Platos del Día</h3>
            <div className="dishes-list">
              {menu.dishes.map((dish, index) => (
                <div key={index} className="dish-row">
                  <span className="dish-name">{dish.name}</span>
                  <span className="dish-price">${dish.price.toLocaleString('es-CL')} CLP</span>
                </div>
              ))}
            </div>
          </div>

          <div className="modal-section">
            <h3>⭐ Calificación</h3>
            {renderStars(menu.rating.average)}
            {user && (
              <div className="rate-section">
                <p className="rate-label">
                  {userRating
                    ? `Tu calificación: ${userRating} estrellas (puedes cambiarla)`
                    : 'Califica este menú:'}
                </p>
                {renderStars(userRating || 0, true)}
              </div>
            )}
          </div>

          <div className="modal-section">
            <h3>📞 Contacto</h3>
            <div className="contact-info">
              <a href={`tel:${menu.userId?.phone}`} className="contact-phone">
                📱 {menu.userId?.phone}
              </a>
              <p className="contact-note">
                Llama directamente para hacer tu pedido
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MenuModal;
