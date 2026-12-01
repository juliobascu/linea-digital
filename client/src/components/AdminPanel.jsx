import { useState, useEffect } from 'react';
import { getAdminStats, getAdminUsers, getAllSubscriptions, getAllPayments, updateUserRole, deleteUser, updatePaymentStatus, getAllAdvertisements, createAdvertisement, updateAdvertisement, deleteAdvertisement, getCarouselConfig, updateCarouselConfig } from '../utils/api';
import AdvertisementManager from './AdvertisementManager';
import './AdminPanel.css';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('stats');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [advertisements, setAdvertisements] = useState([]);
  const [carouselConfig, setCarouselConfig] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'stats') {
        const response = await getAdminStats();
        setStats(response.data);
      } else if (activeTab === 'users') {
        const response = await getAdminUsers();
        setUsers(response.data.users);
      } else if (activeTab === 'subscriptions') {
        const response = await getAllSubscriptions();
        setSubscriptions(response.data.subscriptions);
      } else if (activeTab === 'payments') {
        const response = await getAllPayments();
        setPayments(response.data.payments);
      } else if (activeTab === 'advertisements') {
        const response = await getAllAdvertisements();
        setAdvertisements(response.data.advertisements);
      } else if (activeTab === 'carousel-config') {
        const response = await getCarouselConfig();
        setCarouselConfig(response.data);
      }
    } catch (error) {
      console.error('Error cargando datos:', error);
      alert('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async (userId, newRole) => {
    if (!confirm(`¿Cambiar rol a ${newRole}?`)) return;
    try {
      await updateUserRole(userId, newRole);
      loadData();
    } catch (error) {
      alert('Error al actualizar rol');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('¿Estás seguro de eliminar este usuario? Esta acción no se puede deshacer.')) return;
    try {
      await deleteUser(userId);
      loadData();
    } catch (error) {
      alert('Error al eliminar usuario');
    }
  };

  const handleUpdatePaymentStatus = async (paymentId, status) => {
    try {
      await updatePaymentStatus(paymentId, status);
      loadData();
    } catch (error) {
      alert('Error al actualizar estado de pago');
    }
  };

  const formatCurrency = (amount) => {
    return `$${amount.toLocaleString('es-CL')} CLP`;
  };

  const formatDate = (date) => {
    return new Intl.DateTimeFormat('es-CL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'America/Santiago'
    }).format(new Date(date));
  };

  if (loading && !stats) {
    return <div className="admin-loading">Cargando...</div>;
  }

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <h1>⚙️ Panel de Administración</h1>
      </div>

      <div className="admin-tabs">
        <button
          className={activeTab === 'stats' ? 'active' : ''}
          onClick={() => setActiveTab('stats')}
        >
          📊 Estadísticas
        </button>
        <button
          className={activeTab === 'users' ? 'active' : ''}
          onClick={() => setActiveTab('users')}
        >
          👥 Usuarios
        </button>
        <button
          className={activeTab === 'subscriptions' ? 'active' : ''}
          onClick={() => setActiveTab('subscriptions')}
        >
          💳 Suscripciones
        </button>
        <button
          className={activeTab === 'payments' ? 'active' : ''}
          onClick={() => setActiveTab('payments')}
        >
          💰 Pagos
        </button>
        <button
          className={activeTab === 'advertisements' ? 'active' : ''}
          onClick={() => setActiveTab('advertisements')}
        >
          📢 Publicidad
        </button>
        <button
          className={activeTab === 'carousel-config' ? 'active' : ''}
          onClick={() => setActiveTab('carousel-config')}
        >
          🎠 Config. Carrusel
        </button>
      </div>

      <div className="admin-content">
        {activeTab === 'stats' && stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <h3>👥 Usuarios</h3>
              <div className="stat-value">{stats.users.total}</div>
              <div className="stat-detail">Admins: {stats.users.admins} | Regulares: {stats.users.regular}</div>
            </div>
            <div className="stat-card">
              <h3>📋 Menús</h3>
              <div className="stat-value">{stats.menus.total}</div>
              <div className="stat-detail">Hoy: {stats.menus.today}</div>
            </div>
            <div className="stat-card">
              <h3>💳 Suscripciones</h3>
              <div className="stat-value">{stats.subscriptions.active}</div>
              <div className="stat-detail">Activas: {stats.subscriptions.active} | Expiradas: {stats.subscriptions.expired}</div>
            </div>
            <div className="stat-card">
              <h3>💰 Ingresos</h3>
              <div className="stat-value">{formatCurrency(stats.revenue.total)}</div>
              <div className="stat-detail">Este mes: {formatCurrency(stats.revenue.monthly)}</div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="users-table">
            <table>
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Negocio</th>
                  <th>Teléfono</th>
                  <th>Rol</th>
                  <th>Suscripción</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td>{user.username}</td>
                    <td>{user.businessName}</td>
                    <td>{user.phone}</td>
                    <td>
                      <select
                        value={user.role}
                        onChange={(e) => handleUpdateRole(user._id, e.target.value)}
                      >
                        <option value="user">Usuario</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td>
                      {user.subscription ? (
                        <span className={user.subscription.isActive ? 'status-active' : 'status-expired'}>
                          {user.subscription.isActive ? '✅ Activa' : '❌ Expirada'}
                        </span>
                      ) : (
                        <span className="status-none">Sin suscripción</span>
                      )}
                    </td>
                    <td>
                      <button
                        className="btn-delete"
                        onClick={() => handleDeleteUser(user._id)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'subscriptions' && (
          <div className="subscriptions-table">
            <table>
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Plan</th>
                  <th>Estado</th>
                  <th>Inicio</th>
                  <th>Fin</th>
                  <th>Auto-renovación</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.map((sub) => (
                  <tr key={sub._id}>
                    <td>{sub.userId?.businessName || sub.userId?.username}</td>
                    <td>{sub.plan}</td>
                    <td>
                      <span className={sub.isActive() ? 'status-active' : 'status-expired'}>
                        {sub.isActive() ? '✅ Activa' : '❌ Expirada'}
                      </span>
                    </td>
                    <td>{formatDate(sub.startDate)}</td>
                    <td>{formatDate(sub.endDate)}</td>
                    <td>{sub.autoRenew ? '✅ Sí' : '❌ No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'payments' && (
          <div className="payments-table">
            <table>
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Monto</th>
                  <th>Plan</th>
                  <th>Método</th>
                  <th>Estado</th>
                  <th>Fecha</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment._id}>
                    <td>{payment.userId?.businessName || payment.userId?.username}</td>
                    <td>{formatCurrency(payment.amount)}</td>
                    <td>{payment.plan}</td>
                    <td>{payment.paymentMethod}</td>
                    <td>
                      <select
                        value={payment.status}
                        onChange={(e) => handleUpdatePaymentStatus(payment._id, e.target.value)}
                      >
                        <option value="pending">Pendiente</option>
                        <option value="completed">Completado</option>
                        <option value="failed">Fallido</option>
                        <option value="refunded">Reembolsado</option>
                      </select>
                    </td>
                    <td>{formatDate(payment.paymentDate)}</td>
                    <td>
                      {payment.transactionId && (
                        <small>ID: {payment.transactionId}</small>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'advertisements' && (
          <AdvertisementManager
            advertisements={advertisements}
            onUpdate={loadData}
          />
        )}

        {activeTab === 'carousel-config' && (
          <CarouselConfigPanel
            config={carouselConfig}
            onUpdate={loadData}
          />
        )}
      </div>
    </div>
  );
};

// Componente para configurar el carrusel
const CarouselConfigPanel = ({ config, onUpdate }) => {
  const [formData, setFormData] = useState({
    autoSlideInterval: 5000,
    showIndicators: true,
    animationType: 'fade',
    mobileMaxHeight: 150,
    tabletMaxHeight: 200,
    desktopMaxHeight: 300
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (config) {
      setFormData({
        autoSlideInterval: config.autoSlideInterval || 5000,
        showIndicators: config.showIndicators !== undefined ? config.showIndicators : true,
        animationType: config.animationType || 'fade',
        mobileMaxHeight: config.mobileMaxHeight || 150,
        tabletMaxHeight: config.tabletMaxHeight || 200,
        desktopMaxHeight: config.desktopMaxHeight || 300
      });
    }
  }, [config]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? parseInt(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await updateCarouselConfig(formData);
      setMessage('✅ Configuración guardada exitosamente');
      setTimeout(() => setMessage(''), 3000);
      if (onUpdate) onUpdate();
    } catch (error) {
      setMessage('❌ Error al guardar la configuración');
      console.error('Error:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="carousel-config-panel">
      <h2>⚙️ Configuración del Carrusel de Publicidad</h2>
      
      {message && (
        <div className={`config-message ${message.includes('✅') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="config-form">
        <div className="config-section">
          <h3>⏱️ Tiempo de Cambio Automático</h3>
          <div className="form-group">
            <label>
              Intervalo (milisegundos): {formData.autoSlideInterval}ms ({formData.autoSlideInterval / 1000}s)
            </label>
            <input
              type="range"
              name="autoSlideInterval"
              min="2000"
              max="30000"
              step="1000"
              value={formData.autoSlideInterval}
              onChange={handleChange}
            />
            <div className="range-labels">
              <span>2s</span>
              <span>30s</span>
            </div>
          </div>
        </div>

        <div className="config-section">
          <h3>🎨 Apariencia</h3>
          <div className="form-group">
            <label>
              <input
                type="checkbox"
                name="showIndicators"
                checked={formData.showIndicators}
                onChange={handleChange}
              />
              Mostrar indicadores de puntos
            </label>
          </div>
          <div className="form-group">
            <label>
              Tipo de animación:
              <select
                name="animationType"
                value={formData.animationType}
                onChange={handleChange}
              >
                <option value="fade">Fade (Desvanecer)</option>
                <option value="slide">Slide (Deslizar)</option>
              </select>
            </label>
          </div>
        </div>

        <div className="config-section">
          <h3>📱 Tamaños por Dispositivo</h3>
          <div className="form-group">
            <label>
              Altura máxima en móviles (px):
              <input
                type="number"
                name="mobileMaxHeight"
                min="100"
                max="300"
                value={formData.mobileMaxHeight}
                onChange={handleChange}
              />
            </label>
          </div>
          <div className="form-group">
            <label>
              Altura máxima en tablets (px):
              <input
                type="number"
                name="tabletMaxHeight"
                min="150"
                max="400"
                value={formData.tabletMaxHeight}
                onChange={handleChange}
              />
            </label>
          </div>
          <div className="form-group">
            <label>
              Altura máxima en escritorio (px):
              <input
                type="number"
                name="desktopMaxHeight"
                min="200"
                max="500"
                value={formData.desktopMaxHeight}
                onChange={handleChange}
              />
            </label>
          </div>
        </div>

        <button type="submit" className="btn-save-config" disabled={saving}>
          {saving ? '💾 Guardando...' : '💾 Guardar Configuración'}
        </button>
      </form>
    </div>
  );
};

export default AdminPanel;
