const express = require('express');
const router = express.Router();
const Subscription = require('../models/Subscription');
const Payment = require('../models/Payment');
const { auth } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/subscription');
const { createPreferenceClient, mpClient } = require('../config/mercadopago');
const { Payment: MPPayment } = require('mercadopago');

// Precios de los planes (en CLP)
const PLAN_PRICES = {
  monthly: 9900,      // $9.900 CLP mensual
  quarterly: 24900,   // $24.900 CLP trimestral (3 meses)
  yearly: 89900,      // $89.900 CLP anual
  lifetime: 299000    // $299.000 CLP de por vida
};

// URL del frontend para los retornos de Mercado Pago
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
// URL pública del servidor para notificaciones (ajústala en producción)
const SERVER_PUBLIC_URL = process.env.SERVER_PUBLIC_URL || 'http://localhost:3001';

// Obtener mi suscripción actual
router.get('/my', auth, async (req, res) => {
  try {
    const subscription = await Subscription.findOne({ userId: req.user._id })
      .populate('userId', 'username businessName');

    if (!subscription) {
      return res.json({ subscription: null, isActive: false });
    }

    const isActive = subscription.isActive();

    res.json({
      subscription: {
        ...subscription.toObject(),
        isActive,
        endDate: subscription.endDate
      }
    });
  } catch (error) {
    console.error('Error al obtener suscripción:', error);
    res.status(500).json({ message: 'Error al obtener suscripción', error: error.message });
  }
});

// Crear o renovar suscripción
router.post('/subscribe', auth, async (req, res) => {
  try {
    const { plan, paymentMethod, transactionId, description } = req.body;

    if (!plan || !['monthly', 'quarterly', 'yearly', 'lifetime'].includes(plan)) {
      return res.status(400).json({ message: 'Plan inválido' });
    }

    if (!paymentMethod || !['card', 'transfer', 'cash'].includes(paymentMethod)) {
      return res.status(400).json({ message: 'Método de pago inválido' });
    }

    const amount = PLAN_PRICES[plan];
    const startDate = new Date();
    const endDate = Subscription.calculateEndDate(startDate, plan);

    // Buscar suscripción existente
    let subscription = await Subscription.findOne({ userId: req.user._id });

    if (subscription && subscription.isActive()) {
      // Si hay una suscripción activa, extender desde la fecha de fin
      subscription.startDate = subscription.endDate;
      subscription.endDate = Subscription.calculateEndDate(subscription.endDate, plan);
    } else {
      // Crear nueva suscripción
      if (subscription) {
        subscription.status = 'active';
        subscription.plan = plan;
        subscription.startDate = startDate;
        subscription.endDate = endDate;
      } else {
        subscription = new Subscription({
          userId: req.user._id,
          plan,
          startDate,
          endDate,
          status: 'active'
        });
      }
    }

    await subscription.save();

    // Crear registro de pago
    const payment = new Payment({
      userId: req.user._id,
      subscriptionId: subscription._id,
      amount,
      currency: 'CLP',
      plan,
      paymentMethod,
      status: paymentMethod === 'cash' ? 'pending' : 'completed',
      transactionId: transactionId || `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      description: description || `Pago de suscripción ${plan}`,
      paymentDate: new Date()
    });

    await payment.save();

    await subscription.populate('userId', 'username businessName');

    res.status(201).json({
      message: 'Suscripción activada exitosamente',
      subscription: {
        ...subscription.toObject(),
        isActive: true
      },
      payment: payment.toObject()
    });
  } catch (error) {
    console.error('Error al crear suscripción:', error);
    res.status(500).json({ message: 'Error al crear suscripción', error: error.message });
  }
});

// Crear preferencia de pago de Mercado Pago (solo plan mensual)
router.post('/mercadopago/preference', auth, async (req, res) => {
  try {
    const { plan } = req.body;

    if (!plan || plan !== 'monthly') {
      return res.status(400).json({ message: 'La integración con Mercado Pago está disponible solo para el plan mensual.' });
    }

    const amount = PLAN_PRICES[plan];
    const preference = createPreferenceClient();

    const result = await preference.create({
      body: {
        items: [
          {
            id: 'mensualidad-menu-hoy-arica',
            title: 'Mensualidad Menú de Hoy Arica',
            description: 'Acceso al sistema de publicación de menús por 1 mes',
            quantity: 1,
            currency_id: 'CLP',
            unit_price: amount,
          },
        ],
        payer: {
          email: req.user.email,
          name: req.user.businessName || req.user.username,
        },
        back_urls: {
          success: `${FRONTEND_URL}/?mp_status=approved`,
          failure: `${FRONTEND_URL}/?mp_status=failed`,
          pending: `${FRONTEND_URL}/?mp_status=pending`,
        },
        metadata: {
          userId: req.user._id.toString(),
          plan,
        },
        notification_url: `${SERVER_PUBLIC_URL}/api/subscriptions/mercadopago/webhook`,
      },
    });

    res.json({
      id: result.id,
      init_point: result.init_point,
      sandbox_init_point: result.sandbox_init_point,
    });
  } catch (error) {
    console.error('Error al crear preferencia de Mercado Pago:', error);
    res.status(500).json({ message: 'Error al crear preferencia de pago', error: error.message });
  }
});

// Webhook de Mercado Pago (solo deja registrado el evento por ahora)
router.post('/mercadopago/webhook', async (req, res) => {
  try {
    console.log('🔔 Webhook de Mercado Pago recibido');

    // Extraer tipo e ID del pago desde query o body
    const topic = req.query.type || req.body.type;
    const paymentId = req.query['data.id'] || req.body.data?.id;

    // Solo procesar notificaciones de pagos con ID válido
    if (topic !== 'payment' || !paymentId) {
      return res.sendStatus(200);
    }

    // Evitar reprocesar el mismo pago (reintentos del webhook)
    const existingPayment = await Payment.findOne({ transactionId: String(paymentId) });
    if (existingPayment) {
      console.log('ℹ️ Pago ya procesado, ignorando webhook duplicado:', paymentId);
      return res.sendStatus(200);
    }

    // Consultar el pago en la API de Mercado Pago
    const paymentClient = new MPPayment(mpClient);
    const mpPayment = await paymentClient.get({ id: paymentId });

    const status = mpPayment.status;
    const userId = mpPayment.metadata?.userId;
    const plan = mpPayment.metadata?.plan || 'monthly';
    const amount = mpPayment.transaction_amount || PLAN_PRICES[plan];

    if (!userId || !plan) {
      console.warn('⚠️ Webhook sin metadata de usuario/plan, no se actualiza suscripción');
      return res.sendStatus(200);
    }

    console.log('💳 Pago Mercado Pago recibido:', {
      paymentId,
      status,
      userId,
      plan,
      amount,
    });

    // Mapear estado de Mercado Pago a nuestro modelo
    let internalStatus = 'pending';
    if (status === 'approved') internalStatus = 'completed';
    else if (status === 'rejected' || status === 'cancelled') internalStatus = 'failed';

    // Si el pago está aprobado, crear / extender la suscripción
    let subscription = await Subscription.findOne({ userId });
    const startDate = new Date();

    if (status === 'approved') {
      const endDate = Subscription.calculateEndDate(startDate, plan);

      if (subscription && subscription.isActive()) {
        subscription.startDate = subscription.endDate;
        subscription.endDate = Subscription.calculateEndDate(subscription.endDate, plan);
      } else if (subscription) {
        subscription.status = 'active';
        subscription.plan = plan;
        subscription.startDate = startDate;
        subscription.endDate = endDate;
      } else {
        subscription = new Subscription({
          userId,
          plan,
          startDate,
          endDate,
          status: 'active',
        });
      }

      await subscription.save();
    }

    // Registrar el pago en nuestra base de datos
    if (!subscription) {
      // Si por algún motivo no hay suscripción, no creamos el pago
      console.warn('⚠️ No se encontró/creó suscripción para el pago', paymentId);
      return res.sendStatus(200);
    }

    const payment = new Payment({
      userId,
      subscriptionId: subscription._id,
      amount,
      currency: 'CLP',
      plan,
      paymentMethod: 'card',
      status: internalStatus,
      transactionId: String(paymentId),
      description: mpPayment.description || `Pago de suscripción ${plan} (Mercado Pago)`,
      paymentDate: new Date(mpPayment.date_approved || mpPayment.date_created || Date.now()),
      metadata: mpPayment.metadata || {},
    });

    await payment.save();

    console.log('✅ Webhook procesado correctamente para pago', paymentId);
    res.sendStatus(200);
  } catch (error) {
    console.error('Error procesando webhook de Mercado Pago:', error);
    res.sendStatus(500);
  }
});

// Obtener precios de planes
router.get('/plans', (req, res) => {
  res.json({
    plans: Object.keys(PLAN_PRICES).map(plan => ({
      plan,
      price: PLAN_PRICES[plan],
      priceFormatted: `$${PLAN_PRICES[plan].toLocaleString('es-CL')} CLP`,
      duration: getPlanDuration(plan)
    }))
  });
});

function getPlanDuration(plan) {
  const durations = {
    monthly: '1 mes',
    quarterly: '3 meses',
    yearly: '12 meses',
    lifetime: 'De por vida'
  };
  return durations[plan] || '1 mes';
}

// Obtener historial de pagos del usuario
router.get('/my/payments', auth, async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.user._id })
      .sort({ paymentDate: -1 })
      .populate('subscriptionId', 'plan status endDate');

    res.json({ payments });
  } catch (error) {
    console.error('Error al obtener pagos:', error);
    res.status(500).json({ message: 'Error al obtener pagos', error: error.message });
  }
});

// ========== RUTAS DE ADMINISTRADOR ==========

// Obtener todas las suscripciones (admin)
router.get('/all', auth, requireAdmin, async (req, res) => {
  try {
    const subscriptions = await Subscription.find()
      .populate('userId', 'username businessName phone email')
      .sort({ createdAt: -1 });

    res.json({ subscriptions });
  } catch (error) {
    console.error('Error al obtener suscripciones:', error);
    res.status(500).json({ message: 'Error al obtener suscripciones', error: error.message });
  }
});

// Obtener todos los pagos (admin)
router.get('/payments/all', auth, requireAdmin, async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('userId', 'username businessName phone email')
      .populate('subscriptionId', 'plan status endDate')
      .sort({ paymentDate: -1 });

    res.json({ payments });
  } catch (error) {
    console.error('Error al obtener pagos:', error);
    res.status(500).json({ message: 'Error al obtener pagos', error: error.message });
  }
});

// Actualizar estado de pago (admin)
router.patch('/payments/:id/status', auth, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'completed', 'failed', 'refunded'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Estado inválido' });
    }

    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ message: 'Pago no encontrado' });
    }

    payment.status = status;
    await payment.save();

    // Si el pago se completa, activar la suscripción
    if (status === 'completed') {
      const subscription = await Subscription.findById(payment.subscriptionId);
      if (subscription) {
        subscription.status = 'active';
        await subscription.save();
      }
    }

    res.json({ payment });
  } catch (error) {
    console.error('Error al actualizar pago:', error);
    res.status(500).json({ message: 'Error al actualizar pago', error: error.message });
  }
});

module.exports = router;
