import { useState, useEffect } from 'react';
import { Wallet } from '@mercadopago/sdk-react';
import {
  getMySubscription,
  getSubscriptionPlans,
  subscribe,
  getMyPayments,
  createMercadoPagoPreference,
} from '../utils/api';
import Alert from './Alert';
import './Subscription.css';

const Subscription = () => {
  const [subscription, setSubscription] = useState(null);
  const [plans, setPlans] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('transfer');
  const [transactionId, setTransactionId] = useState('');
  const [description, setDescription] = useState('');
  const [alert, setAlert] = useState({ show: false, message: '', type: 'info' });
  const [mpPreferenceId, setMpPreferenceId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  // Mensaje al volver de Mercado Pago (back_urls con ?mp_status=)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const mpStatus = params.get('mp_status');
    if (!mpStatus) return;

    const messages = {
      approved: 'Pago aprobado. Tu suscripción se activará en breve.',
      pending: 'Pago pendiente. Cuando se acredite te notificaremos.',
      failed: 'Pago rechazado o cancelado. Puedes intentar de nuevo.',
    };
    setAlert({ show: true, message: messages[mpStatus] || messages.failed, type: mpStatus === 'approved' ? 'success' : mpStatus === 'pending' ? 'info' : 'error' });
    loadData();
    window.history.replaceState({}, '', window.location.pathname || '/');
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [subResponse, plansResponse, paymentsResponse] = await Promise.all([
        getMySubscription(),
        getSubscriptionPlans(),
        getMyPayments()
      ]);
      setSubscription(subResponse.data.subscription);
      setPlans(plansResponse.data.plans);
      setPayments(paymentsResponse.data.payments);
    } catch (error) {
      console.error('Error cargando datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async () => {
    if (!selectedPlan) {
      setAlert({
        show: true,
        message: 'Por favor selecciona un plan',
        type: 'warning'
      });
      return;
    }

    if (paymentMethod === 'transfer' && !transactionId.trim()) {
      setAlert({
        show: true,
        message: 'Por favor ingresa el número de transacción',
        type: 'warning'
      });
      return;
    }

    // Flujo Mercado Pago: crear preferencia y mostrar botón Wallet (solo plan mensual)
    if (paymentMethod === 'mercadopago') {
      if (selectedPlan !== 'monthly') {
        setAlert({
          show: true,
          message: 'Mercado Pago está disponible solo para el plan mensual.',
          type: 'warning',
        });
        return;
      }

      setSubscribing(true);
      try {
        const response = await createMercadoPagoPreference(selectedPlan);
        const { id } = response.data;
        if (!id) throw new Error('No se pudo obtener la preferencia de Mercado Pago.');
        setMpPreferenceId(id);
      } catch (error) {
        console.error('Error al crear preferencia de Mercado Pago:', error);
        setAlert({
          show: true,
          message:
            error.response?.data?.message ||
            'Error al iniciar el pago con Mercado Pago',
          type: 'error',
        });
      } finally {
        setSubscribing(false);
      }
      return;
    }

    setSubscribing(true);
    try {
      await subscribe({
        plan: selectedPlan,
        paymentMethod,
        transactionId: transactionId || undefined,
        description: description || undefined
      });
      setAlert({
        show: true,
        message: 'Suscripción procesada. Un administrador revisará tu pago.',
        type: 'success'
      });
      loadData();
      setSelectedPlan(null);
      setTransactionId('');
      setDescription('');
    } catch (error) {
      setAlert({
        show: true,
        message: error.response?.data?.message || 'Error al procesar suscripción',
        type: 'error'
      });
    } finally {
      setSubscribing(false);
    }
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

  const formatCurrency = (amount) => {
    return `$${amount.toLocaleString('es-CL')} CLP`;
  };

  // Función para obtener los meses pagados
  const getPaidMonths = () => {
    if (!subscription || !payments.length) return [];

    const paidMonths = new Set();
    const currentDate = new Date();
    
    // Procesar cada pago completado
    payments
      .filter(p => p.status === 'completed')
      .forEach(payment => {
        const paymentDate = new Date(payment.paymentDate);
        const monthsToAdd = getMonthsForPlan(payment.plan);
        
        for (let i = 0; i < monthsToAdd; i++) {
          const monthDate = new Date(paymentDate);
          monthDate.setMonth(monthDate.getMonth() + i);
          const monthKey = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}`;
          paidMonths.add(monthKey);
        }
      });

    return Array.from(paidMonths).sort();
  };

  // Función para obtener cuántos meses cubre cada plan
  const getMonthsForPlan = (plan) => {
    const planMonths = {
      monthly: 1,
      quarterly: 3,
      yearly: 12,
      lifetime: 1200 // 100 años, prácticamente infinito
    };
    return planMonths[plan] || 1;
  };

  // Función para obtener los últimos 12 meses
  const getLast12Months = () => {
    const months = [];
    const currentDate = new Date();
    
    for (let i = 11; i >= 0; i--) {
      const date = new Date(currentDate);
      date.setMonth(date.getMonth() - i);
      months.push({
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        monthName: date.toLocaleString('es-CL', { month: 'long', year: 'numeric' }),
        key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      });
    }
    
    return months;
  };

  // Función para verificar si un mes está pagado
  const isMonthPaid = (monthKey) => {
    const paidMonths = getPaidMonths();
    return paidMonths.includes(monthKey);
  };

  // Función para verificar si un mes está activo (cubierto por suscripción activa)
  const isMonthActive = (monthKey) => {
    if (!subscription || !subscription.isActive) return false;
    
    const [year, month] = monthKey.split('-').map(Number);
    const monthDate = new Date(year, month - 1, 1);
    const subscriptionStart = new Date(subscription.startDate);
    const subscriptionEnd = new Date(subscription.endDate);
    
    return monthDate >= subscriptionStart && monthDate <= subscriptionEnd;
  };

  if (loading) {
    return <div className="subscription-loading">Cargando...</div>;
  }

  const isActive = subscription?.isActive;
  const paidMonths = getPaidMonths();
  const last12Months = getLast12Months();

  return (
    <div className="subscription-container">
      <div className="subscription-card">
        <h1>💳 Suscripción</h1>

        {isActive ? (
          <div className="subscription-active">
            <div className="status-badge active">✅ Suscripción Activa</div>
            <div className="subscription-info">
              <p><strong>Plan:</strong> {subscription.plan}</p>
              <p><strong>Válida hasta:</strong> {formatDate(subscription.endDate)}</p>
              <p><strong>Auto-renovación:</strong> {subscription.autoRenew ? 'Sí' : 'No'}</p>
            </div>
          </div>
        ) : (
          <div className="subscription-inactive">
            <div className="status-badge inactive">❌ Sin Suscripción Activa</div>
            <p>Necesitas una suscripción activa para publicar menús.</p>
          </div>
        )}

        <div className="plans-section">
          <h2>Planes Disponibles</h2>
          <div className="plans-grid">
            {plans.map((plan) => (
              <div
                key={plan.plan}
                className={`plan-card ${selectedPlan === plan.plan ? 'selected' : ''}`}
                onClick={() => setSelectedPlan(plan.plan)}
              >
                <h3>{plan.plan === 'monthly' ? '📅 Mensual' : 
                      plan.plan === 'quarterly' ? '📆 Trimestral' :
                      plan.plan === 'yearly' ? '📅 Anual' : '♾️ De por vida'}</h3>
                <div className="plan-price">{plan.priceFormatted}</div>
                <div className="plan-duration">{plan.duration}</div>
                {selectedPlan === plan.plan && <div className="check-mark">✓</div>}
              </div>
            ))}
          </div>
        </div>

        {selectedPlan && (
          <div className="payment-section">
            <h2>Método de Pago</h2>
            <div className="payment-methods">
              <label>
                <input
                  type="radio"
                  value="transfer"
                  checked={paymentMethod === 'transfer'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                Transferencia Bancaria
              </label>
              <label>
                <input
                  type="radio"
                  value="mercadopago"
                  checked={paymentMethod === 'mercadopago'}
                  onChange={(e) => {
                    setPaymentMethod(e.target.value);
                    setMpPreferenceId(null);
                  }}
                />
                Tarjeta / Débito (Mercado Pago)
              </label>
              <label>
                <input
                  type="radio"
                  value="cash"
                  checked={paymentMethod === 'cash'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                Efectivo
              </label>
            </div>

            {paymentMethod === 'transfer' && (
              <div className="form-group">
                <label>Número de Transacción</label>
                <input
                  type="text"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="Ingresa el número de transacción"
                />
              </div>
            )}

            {paymentMethod === 'mercadopago' && selectedPlan === 'monthly' && (
              <div className="mercadopago-wallet-section">
                {!mpPreferenceId ? (
                  <button
                    type="button"
                    className="btn-subscribe"
                    onClick={handleSubscribe}
                    disabled={subscribing}
                  >
                    {subscribing ? 'Cargando...' : 'Ver botón de pago Mercado Pago'}
                  </button>
                ) : (
                  <div className="wallet-brick-container">
                    <Wallet initialization={{ preferenceId: mpPreferenceId }} />
                  </div>
                )}
              </div>
            )}

            {paymentMethod !== 'mercadopago' && (
              <>
                <div className="form-group">
                  <label>Descripción (opcional)</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Información adicional sobre el pago"
                    rows="3"
                  />
                </div>
                <button
                  className="btn-subscribe"
                  onClick={handleSubscribe}
                  disabled={subscribing}
                >
                  {subscribing ? 'Procesando...' : 'Suscribirse'}
                </button>
              </>
            )}
          </div>
        )}

        <div className="months-status">
          <h2>Estado de Pagos por Mes</h2>
          <div className="months-grid">
            {last12Months.map((month, index) => {
              const paid = isMonthPaid(month.key);
              const active = isMonthActive(month.key);
              
              return (
                <div
                  key={`${month.key}-${index}`}
                  className={`month-card ${paid ? 'paid' : 'unpaid'} ${active ? 'active' : ''}`}
                >
                  <div className="month-name">{month.monthName}</div>
                  <div className="month-status">
                    {paid ? (
                      <span className="status-badge paid-badge">✅ Pagado</span>
                    ) : active ? (
                      <span className="status-badge active-badge">🟢 Activo</span>
                    ) : (
                      <span className="status-badge unpaid-badge">❌ Sin pago</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="months-legend">
            <div className="legend-item">
              <span className="legend-color paid"></span>
              <span>Mes pagado</span>
            </div>
            <div className="legend-item">
              <span className="legend-color active"></span>
              <span>Mes activo (cubierto por suscripción)</span>
            </div>
            <div className="legend-item">
              <span className="legend-color unpaid"></span>
              <span>Mes sin pago</span>
            </div>
          </div>
        </div>

        <div className="payments-history">
          <h2>Historial de Pagos</h2>
          {payments.length === 0 ? (
            <p>No hay pagos registrados</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Plan</th>
                  <th>Monto</th>
                  <th>Método</th>
                  <th>Estado</th>
                  <th>Meses Cubiertos</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment._id}>
                    <td>{formatDate(payment.paymentDate)}</td>
                    <td>{payment.plan}</td>
                    <td>{formatCurrency(payment.amount)}</td>
                    <td>{payment.paymentMethod}</td>
                    <td>
                      <span className={`payment-status ${payment.status}`}>
                        {payment.status === 'completed' ? '✅ Completado' :
                         payment.status === 'pending' ? '⏳ Pendiente' :
                         payment.status === 'failed' ? '❌ Fallido' : '↩️ Reembolsado'}
                      </span>
                    </td>
                    <td>{getMonthsForPlan(payment.plan)} {getMonthsForPlan(payment.plan) === 1 ? 'mes' : 'meses'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Alert
        show={alert.show}
        message={alert.message}
        type={alert.type}
        onClose={() => setAlert({ show: false, message: '', type: 'info' })}
      />
    </div>
  );
};

export default Subscription;
