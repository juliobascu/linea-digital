const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Menu = require('../models/Menu');
const Subscription = require('../models/Subscription');
const Payment = require('../models/Payment');
const { auth } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/subscription');

// Obtener estadísticas generales
router.get('/stats', auth, requireAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalAdmins = await User.countDocuments({ role: 'admin' });
    const totalMenus = await Menu.countDocuments();
    const todayMenus = await Menu.countDocuments({
      date: {
        $gte: new Date(new Date().setHours(0, 0, 0, 0)),
        $lt: new Date(new Date().setHours(23, 59, 59, 999))
      }
    });

    const activeSubscriptions = await Subscription.countDocuments({
      status: 'active',
      endDate: { $gt: new Date() }
    });
    const expiredSubscriptions = await Subscription.countDocuments({
      $or: [
        { status: 'expired' },
        { endDate: { $lte: new Date() } }
      ]
    });

    const totalPayments = await Payment.countDocuments({ status: 'completed' });
    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const monthlyRevenue = await Payment.aggregate([
      {
        $match: {
          status: 'completed',
          paymentDate: {
            $gte: new Date(new Date().setMonth(new Date().getMonth() - 1))
          }
        }
      },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    res.json({
      users: {
        total: totalUsers,
        admins: totalAdmins,
        regular: totalUsers - totalAdmins
      },
      menus: {
        total: totalMenus,
        today: todayMenus
      },
      subscriptions: {
        active: activeSubscriptions,
        expired: expiredSubscriptions,
        total: activeSubscriptions + expiredSubscriptions
      },
      revenue: {
        total: totalRevenue[0]?.total || 0,
        monthly: monthlyRevenue[0]?.total || 0
      }
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ message: 'Error al obtener estadísticas', error: error.message });
  }
});

// Obtener todos los usuarios
router.get('/users', auth, requireAdmin, async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });

    // Obtener información de suscripción para cada usuario
    const usersWithSubscription = await Promise.all(
      users.map(async (user) => {
        const subscription = await Subscription.findOne({ userId: user._id });
        return {
          ...user.toObject(),
          subscription: subscription ? {
            ...subscription.toObject(),
            isActive: subscription.isActive()
          } : null
        };
      })
    );

    res.json({ users: usersWithSubscription });
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({ message: 'Error al obtener usuarios', error: error.message });
  }
});

// Actualizar rol de usuario
router.patch('/users/:id/role', auth, requireAdmin, async (req, res) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Rol inválido' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    user.role = role;
    await user.save();

    res.json({ user: { ...user.toObject(), password: undefined } });
  } catch (error) {
    console.error('Error al actualizar rol:', error);
    res.status(500).json({ message: 'Error al actualizar rol', error: error.message });
  }
});

// Eliminar usuario
router.delete('/users/:id', auth, requireAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    // Eliminar suscripciones y pagos relacionados
    await Subscription.deleteMany({ userId: user._id });
    await Payment.deleteMany({ userId: user._id });
    await Menu.deleteMany({ userId: user._id });

    await User.findByIdAndDelete(req.params.id);

    res.json({ message: 'Usuario eliminado exitosamente' });
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    res.status(500).json({ message: 'Error al eliminar usuario', error: error.message });
  }
});

module.exports = router;
