import { useState, useEffect } from 'react';
import { getTodayMenus } from '../utils/api';
import MenuCard from './MenuCard';
import './MenuList.css';

const MenuList = () => {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadMenus();
  }, []);

  const loadMenus = async () => {
    try {
      setLoading(true);
      const response = await getTodayMenus();
      setMenus(response.data);
      setError('');
    } catch (err) {
      setError('Error al cargar los menús');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="menu-list-container">
        <div className="loading">Cargando menús...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="menu-list-container">
        <div className="error">{error}</div>
      </div>
    );
  }

  return (
    <div className="menu-list-container">
      <div className="menu-list-header">
        <h1>🍽️ Menús de Hoy - Arica</h1>
        <p className="menu-count">{menus.length} {menus.length === 1 ? 'menú disponible' : 'menús disponibles'}</p>
      </div>

      {menus.length === 0 ? (
        <div className="empty-state">
          <p>📭 No hay menús disponibles hoy</p>
          <p className="empty-subtitle">Sé el primero en publicar tu menú</p>
        </div>
      ) : (
        <div className="menu-grid">
          {menus.map((menu) => (
            <MenuCard key={menu._id} menu={menu} onUpdate={loadMenus} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MenuList;
