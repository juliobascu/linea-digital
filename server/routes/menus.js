const express = require('express');
const router = express.Router();
const Menu = require('../models/Menu');
const Subscription = require('../models/Subscription');
const { auth } = require('../middleware/auth');
const { requireActiveSubscription } = require('../middleware/subscription');
const { deleteImage } = require('../utils/imageProcessor');
const path = require('path');

// Obtener todos los menús del día actual, ordenados por rating
// Solo muestra menús de usuarios con suscripción activa
router.get('/today', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Obtener todos los menús del día
    const allMenus = await Menu.find({
      date: {
        $gte: today,
        $lt: tomorrow
      }
    })
      .populate('userId', 'businessName phone role')
      .exec();

    // Obtener todas las suscripciones activas
    const activeSubscriptions = await Subscription.find({
      status: 'active',
      endDate: { $gt: new Date() }
    }).select('userId');

    const activeUserIds = new Set(
      activeSubscriptions.map(sub => sub.userId.toString())
    );

    // Filtrar menús: solo mostrar los de usuarios con suscripción activa o administradores
    const filteredMenus = allMenus.filter(menu => {
      const userId = menu.userId?._id?.toString() || menu.userId?.toString();
      const userRole = menu.userId?.role;
      
      // Los administradores siempre pueden ver sus menús
      if (userRole === 'admin') {
        return true;
      }
      
      // Solo usuarios con suscripción activa
      return activeUserIds.has(userId);
    });

    // Ordenar por rating
    filteredMenus.sort((a, b) => {
      if (b.rating.average !== a.rating.average) {
        return b.rating.average - a.rating.average;
      }
      if (b.rating.count !== a.rating.count) {
        return b.rating.count - a.rating.count;
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    res.json(filteredMenus);
  } catch (error) {
    console.error('Error al obtener menús:', error);
    res.status(500).json({ message: 'Error al obtener menús', error: error.message });
  }
});

// Obtener un menú específico
// Solo permite ver menús de usuarios con suscripción activa o administradores
router.get('/:id', async (req, res) => {
  try {
    const menu = await Menu.findById(req.params.id)
      .populate('userId', 'businessName phone role')
      .exec();

    if (!menu) {
      return res.status(404).json({ message: 'Menú no encontrado' });
    }

    // Verificar si el usuario tiene suscripción activa (excepto admins)
    const userRole = menu.userId?.role;
    if (userRole !== 'admin') {
      const subscription = await Subscription.findOne({
        userId: menu.userId?._id || menu.userId,
        status: 'active',
        endDate: { $gt: new Date() }
      });

      if (!subscription) {
        return res.status(403).json({ 
          message: 'Este menú no está disponible. El usuario no tiene una suscripción activa.' 
        });
      }
    }

    res.json(menu);
  } catch (error) {
    console.error('Error al obtener menú:', error);
    res.status(500).json({ message: 'Error al obtener menú', error: error.message });
  }
});

// Crear o actualizar menú del día (solo uno por día por usuario)
router.post('/', auth, requireActiveSubscription, async (req, res) => {
  try {
    const { photo, dishes, description } = req.body;

    if (!photo || !dishes || !Array.isArray(dishes) || dishes.length === 0) {
      return res.status(400).json({ message: 'Foto y al menos un plato son requeridos' });
    }

    // Validar que cada plato tenga nombre y precio
    for (const dish of dishes) {
      if (!dish.name || dish.price === undefined) {
        return res.status(400).json({ message: 'Cada plato debe tener nombre y precio' });
      }
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Buscar si ya existe un menú para hoy
    let menu = await Menu.findOne({
      userId: req.user._id,
      date: {
        $gte: today,
        $lt: tomorrow
      }
    });

    if (menu) {
      // Eliminar imagen anterior si existe y es diferente
      if (menu.photo && menu.photo !== photo && !menu.photo.startsWith('http')) {
        const oldImagePath = path.join(__dirname, '../', menu.photo);
        deleteImage(oldImagePath);
      }
      
      // Actualizar menú existente
      menu.photo = photo;
      menu.dishes = dishes;
      menu.description = description || '';
      menu.updatedAt = new Date();
      await menu.save();
      await menu.populate('userId', 'businessName phone');
      return res.json(menu);
    } else {
      // Crear nuevo menú
      menu = new Menu({
        userId: req.user._id,
        date: today,
        photo,
        dishes,
        description: description || ''
      });
      await menu.save();
      await menu.populate('userId', 'businessName phone');
      return res.status(201).json(menu);
    }
  } catch (error) {
    console.error('Error al crear/actualizar menú:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Ya tienes un menú para hoy' });
    }
    res.status(500).json({ message: 'Error al crear/actualizar menú', error: error.message });
  }
});

// Obtener menú del usuario para hoy
router.get('/my/today', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const menu = await Menu.findOne({
      userId: req.user._id,
      date: {
        $gte: today,
        $lt: tomorrow
      }
    })
      .populate('userId', 'businessName phone')
      .exec();

    if (!menu) {
      return res.status(404).json({ message: 'No tienes un menú para hoy' });
    }

    res.json(menu);
  } catch (error) {
    console.error('Error al obtener menú:', error);
    res.status(500).json({ message: 'Error al obtener menú', error: error.message });
  }
});

// Calificar un menú
router.post('/:id/rate', auth, async (req, res) => {
  try {
    const { stars } = req.body;

    if (!stars || stars < 1 || stars > 5) {
      return res.status(400).json({ message: 'Debes proporcionar una calificación entre 1 y 5 estrellas' });
    }

    const menu = await Menu.findById(req.params.id);
    if (!menu) {
      return res.status(404).json({ message: 'Menú no encontrado' });
    }

    // Verificar si el usuario ya calificó este menú
    const existingRating = menu.rating.ratings.find(
      r => r.userId.toString() === req.user._id.toString()
    );

    if (existingRating) {
      // Actualizar calificación existente
      existingRating.stars = stars;
    } else {
      // Agregar nueva calificación
      menu.rating.ratings.push({
        userId: req.user._id,
        stars
      });
    }

    // Recalcular promedio
    menu.calculateRating();
    await menu.save();
    await menu.populate('userId', 'businessName phone');

    res.json(menu);
  } catch (error) {
    console.error('Error al calificar menú:', error);
    res.status(500).json({ message: 'Error al calificar menú', error: error.message });
  }
});

module.exports = router;
