const express = require('express');
const router = express.Router();
const Advertisement = require('../models/Advertisement');
const CarouselConfig = require('../models/CarouselConfig');
const { auth } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/subscription');
const upload = require('../config/upload');
const { processImage } = require('../utils/imageProcessor');
const path = require('path');

// Obtener publicidades activas del día (público) - Devuelve todas las activas para el carrusel
router.get('/active', async (req, res) => {
  try {
    const now = new Date();
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);

    // Buscar todas las publicidades que estén activas y dentro del rango de fechas
    const advertisements = await Advertisement.find({
      isActive: true,
      $expr: {
        $and: [
          { $lte: ['$startDate', now] }, // La fecha de inicio debe ser menor o igual a ahora
          { $gte: ['$endDate', today] }  // La fecha de fin debe ser mayor o igual a hoy
        ]
      }
    })
      .populate('createdBy', 'username businessName')
      .sort({ createdAt: -1 })
      .exec();

    console.log('🔍 Buscando publicidades activas:', {
      now: now.toISOString(),
      today: today.toISOString(),
      found: advertisements.length,
      count: advertisements.length
    });

    // Obtener configuración del carrusel
    const config = await CarouselConfig.getConfig();

    // Mantener compatibilidad: si solo hay una, devolverla como 'advertisement'
    // Si hay múltiples, devolverlas como 'advertisements'
    if (advertisements.length === 1) {
      res.json({ 
        advertisement: advertisements[0],
        advertisements: advertisements,
        config: config
      });
    } else {
      res.json({ 
        advertisement: advertisements.length > 0 ? advertisements[0] : null,
        advertisements: advertisements,
        config: config
      });
    }
  } catch (error) {
    console.error('Error al obtener publicidades:', error);
    res.status(500).json({ message: 'Error al obtener publicidades', error: error.message });
  }
});

// ========== RUTAS DE ADMINISTRADOR ==========

// Obtener todas las publicidades (admin)
router.get('/all', auth, requireAdmin, async (req, res) => {
  try {
    const advertisements = await Advertisement.find()
      .populate('createdBy', 'username businessName')
      .sort({ createdAt: -1 })
      .exec();

    res.json({ advertisements });
  } catch (error) {
    console.error('Error al obtener publicidades:', error);
    res.status(500).json({ message: 'Error al obtener publicidades', error: error.message });
  }
});

// Crear nueva publicidad (admin)
router.post('/', auth, requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const { title, link, startDate, endDate, isActive } = req.body;

    if (!title || !startDate || !endDate) {
      return res.status(400).json({ message: 'Título, fecha de inicio y fecha de fin son requeridos' });
    }

    let imageUrl = '';

    if (req.file) {
      // Procesar y optimizar la imagen
      const optimizedPath = await processImage(req.file.path);
      const relativePath = path.relative(path.join(__dirname, '../'), optimizedPath);
      imageUrl = `/${relativePath.replace(/\\/g, '/')}`;
    } else if (req.body.image) {
      // Si viene como URL
      imageUrl = req.body.image;
    } else {
      return res.status(400).json({ message: 'Se requiere una imagen' });
    }

    const advertisement = new Advertisement({
      title,
      image: imageUrl,
      link: link || '',
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      isActive: isActive !== undefined ? isActive === 'true' : true,
      createdBy: req.user._id
    });

    await advertisement.save();
    await advertisement.populate('createdBy', 'username businessName');

    res.status(201).json({ advertisement });
  } catch (error) {
    console.error('Error al crear publicidad:', error);
    res.status(500).json({ message: 'Error al crear publicidad', error: error.message });
  }
});

// Actualizar publicidad (admin)
router.put('/:id', auth, requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const { title, link, startDate, endDate, isActive } = req.body;

    const advertisement = await Advertisement.findById(req.params.id);
    if (!advertisement) {
      return res.status(404).json({ message: 'Publicidad no encontrada' });
    }

    if (title) advertisement.title = title;
    if (link !== undefined) advertisement.link = link;
    if (startDate) advertisement.startDate = new Date(startDate);
    if (endDate) advertisement.endDate = new Date(endDate);
    if (isActive !== undefined) advertisement.isActive = isActive === 'true' || isActive === true;

    if (req.file) {
      // Eliminar imagen anterior si existe
      if (advertisement.image && !advertisement.image.startsWith('http')) {
        const { deleteImage } = require('../utils/imageProcessor');
        const oldImagePath = path.join(__dirname, '../', advertisement.image);
        deleteImage(oldImagePath);
      }

      // Procesar nueva imagen
      const optimizedPath = await processImage(req.file.path);
      const relativePath = path.relative(path.join(__dirname, '../'), optimizedPath);
      advertisement.image = `/${relativePath.replace(/\\/g, '/')}`;
    } else if (req.body.image && req.body.image !== advertisement.image) {
      advertisement.image = req.body.image;
    }

    await advertisement.save();
    await advertisement.populate('createdBy', 'username businessName');

    res.json({ advertisement });
  } catch (error) {
    console.error('Error al actualizar publicidad:', error);
    res.status(500).json({ message: 'Error al actualizar publicidad', error: error.message });
  }
});

// Eliminar publicidad (admin)
router.delete('/:id', auth, requireAdmin, async (req, res) => {
  try {
    const advertisement = await Advertisement.findById(req.params.id);
    if (!advertisement) {
      return res.status(404).json({ message: 'Publicidad no encontrada' });
    }

    // Eliminar imagen si existe
    if (advertisement.image && !advertisement.image.startsWith('http')) {
      const { deleteImage } = require('../utils/imageProcessor');
      const oldImagePath = path.join(__dirname, '../', advertisement.image);
      deleteImage(oldImagePath);
    }

    await Advertisement.findByIdAndDelete(req.params.id);

    res.json({ message: 'Publicidad eliminada exitosamente' });
  } catch (error) {
    console.error('Error al eliminar publicidad:', error);
    res.status(500).json({ message: 'Error al eliminar publicidad', error: error.message });
  }
});

// Obtener configuración del carrusel (solo admin)
router.get('/carousel/config', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Solo administradores pueden ver la configuración' });
    }
    const config = await CarouselConfig.getConfig();
    res.json(config);
  } catch (error) {
    console.error('Error al obtener configuración:', error);
    res.status(500).json({ message: 'Error al obtener configuración', error: error.message });
  }
});

// Actualizar configuración del carrusel (solo admin)
router.put('/carousel/config', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Solo administradores pueden actualizar la configuración' });
    }

    const config = await CarouselConfig.getConfig();
    
    // Actualizar solo los campos proporcionados
    if (req.body.autoSlideInterval !== undefined) config.autoSlideInterval = req.body.autoSlideInterval;
    if (req.body.showIndicators !== undefined) config.showIndicators = req.body.showIndicators;
    if (req.body.animationType !== undefined) config.animationType = req.body.animationType;
    if (req.body.mobileMaxHeight !== undefined) config.mobileMaxHeight = req.body.mobileMaxHeight;
    if (req.body.tabletMaxHeight !== undefined) config.tabletMaxHeight = req.body.tabletMaxHeight;
    if (req.body.desktopMaxHeight !== undefined) config.desktopMaxHeight = req.body.desktopMaxHeight;

    await config.save();
    res.json({ message: 'Configuración actualizada', config });
  } catch (error) {
    console.error('Error al actualizar configuración:', error);
    res.status(500).json({ message: 'Error al actualizar configuración', error: error.message });
  }
});

module.exports = router;
