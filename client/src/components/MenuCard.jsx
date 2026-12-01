import { useState } from 'react';
import MenuModal from './MenuModal';
import { getServerUrl } from '../utils/apiConfig';
import './MenuCard.css';

const MenuCard = ({ menu, onUpdate }) => {
  const [showModal, setShowModal] = useState(false);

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

  const renderStars = (rating) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <div className="stars">
        {[...Array(fullStars)].map((_, i) => (
          <span key={i} className="star full">⭐</span>
        ))}
        {hasHalfStar && <span className="star half">⭐</span>}
        {[...Array(emptyStars)].map((_, i) => (
          <span key={i} className="star empty">☆</span>
        ))}
        <span className="rating-text">
          {rating > 0 ? rating.toFixed(1) : 'Sin calificar'} ({menu.rating.count})
        </span>
      </div>
    );
  };

  return (
    <>
      <div className="menu-card" onClick={() => setShowModal(true)}>
        <div className="menu-card-image">
          <div className="menu-created-date">
            📅 {formatMenuDate(menu.createdAt)}
          </div>
          <img 
            src={menu.photo?.startsWith('http') ? menu.photo : `${getServerUrl()}${menu.photo}`} 
            alt={menu.userId?.businessName || 'Menú'} 
          />
          {menu.rating.average > 0 && (
            <div className="rating-badge">
              ⭐ {menu.rating.average.toFixed(1)}
            </div>
          )}
        </div>
        <div className="menu-card-content">
          <h3 className="menu-card-title">{menu.userId?.businessName || 'Negocio'}</h3>
          <div className="menu-card-dishes">
            {menu.dishes.slice(0, 3).map((dish, index) => (
              <div key={index} className="dish-item">
                <span className="dish-name">{dish.name}</span>
                <span className="dish-price">${dish.price.toLocaleString('es-CL')} CLP</span>
              </div>
            ))}
            {menu.dishes.length > 3 && (
              <div className="dish-more">+{menu.dishes.length - 3} más</div>
            )}
          </div>
          {renderStars(menu.rating.average)}
        </div>
      </div>

      {showModal && (
        <MenuModal
          menu={menu}
          onClose={() => setShowModal(false)}
          onUpdate={onUpdate}
        />
      )}
    </>
  );
};

export default MenuCard;
