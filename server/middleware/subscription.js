const Subscription = require('../models/Subscription');

/**
 * Middleware para verificar que el usuario tiene una suscripción activa
 */
const requireActiveSubscription = async (req, res, next) => {
  try {
    // Los administradores no necesitan suscripción
    if (req.user.role === 'admin') {
      return next();
    }

    const subscription = await Subscription.findOne({ userId: req.user._id });

    if (!subscription) {
      return res.status(403).json({
        message: 'No tienes una suscripción activa. Por favor, suscríbete para publicar menús.',
        requiresSubscription: true
      });
    }

    if (!subscription.isActive()) {
      return res.status(403).json({
        message: 'Tu suscripción ha expirado. Por favor, renueva tu suscripción para continuar publicando.',
        requiresSubscription: true,
        expired: true
      });
    }

    req.subscription = subscription;
    next();
  } catch (error) {
    console.error('Error verificando suscripción:', error);
    res.status(500).json({ message: 'Error al verificar suscripción' });
  }
};

/**
 * Middleware para verificar que el usuario es administrador
 */
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Acceso denegado. Se requieren permisos de administrador.' });
  }
  next();
};

module.exports = {
  requireActiveSubscription,
  requireAdmin
};
