import { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { useTheme } from './context/ThemeContext';
import Login from './components/Login';
import Register from './components/Register';
import MenuList from './components/MenuList';
import CreateMenu from './components/CreateMenu';
import AdminPanel from './components/AdminPanel';
import Subscription from './components/Subscription';
import AdvertisementBanner from './components/AdvertisementBanner';
import './App.css';

function App() {
  const { user, logout, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [showRegister, setShowRegister] = useState(false);
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showSubscription, setShowSubscription] = useState(false);
  const [currentDateTime, setCurrentDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000); // Actualizar cada segundo

    return () => clearInterval(timer);
  }, []);

  // Abrir Suscripción al volver de Mercado Pago (back_urls con ?mp_status=)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const mpStatus = params.get('mp_status');
    if (mpStatus) setShowSubscription(true);
  }, []);

  const formatDateTime = (date) => {
    return new Intl.DateTimeFormat('es-CL', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZone: 'America/Santiago'
    }).format(date);
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Cargando...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="app">
        <AdvertisementBanner />
        {showRegister ? (
          <Register onSwitchToLogin={() => setShowRegister(false)} />
        ) : (
          <Login onSwitchToRegister={() => setShowRegister(true)} />
        )}
      </div>
    );
  }

  return (
    <div className="app">
      <AdvertisementBanner />
      <header className="app-header">
        <div className="header-content">
          <div className="header-title-section">
            <h1 className="app-title">🍽️ Menú Diario Arica</h1>
            <div className="current-datetime">{formatDateTime(currentDateTime)}</div>
          </div>
          <div className="header-actions">
            <span className="user-name">{user.businessName}</span>
            <button onClick={toggleTheme} className="btn-header btn-theme" title={theme === 'light' ? 'Modo Oscuro' : 'Modo Claro'}>
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            {user.role === 'admin' && (
              <button onClick={() => setShowAdmin(!showAdmin)} className="btn-header">
                {showAdmin ? '📋 Ver Menús' : '⚙️ Admin'}
              </button>
            )}
            <button onClick={() => setShowSubscription(!showSubscription)} className="btn-header">
              💳 Suscripción
            </button>
            {user.role !== 'admin' && !showAdmin && !showSubscription && (
              <button onClick={() => setShowCreateMenu(!showCreateMenu)} className="btn-header">
                {showCreateMenu ? '📋 Ver Menús' : '➕ Crear Menú'}
              </button>
            )}
            <button onClick={logout} className="btn-header btn-logout">
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        {showAdmin ? (
          <AdminPanel />
        ) : showSubscription ? (
          <Subscription />
        ) : showCreateMenu ? (
          <CreateMenu onSuccess={() => setShowCreateMenu(false)} />
        ) : (
          <MenuList />
        )}
      </main>
    </div>
  );
}

export default App;
