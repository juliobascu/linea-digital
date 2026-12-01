const express = require('express');
const router = express.Router();
const upload = require('../config/upload');
const { processImage } = require('../utils/imageProcessor');
const { auth } = require('../middleware/auth');
const path = require('path');

// Endpoint para subir imagen
router.post('/image', auth, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No se proporcionó ninguna imagen' });
    }

    // Procesar y optimizar la imagen
    const optimizedPath = await processImage(req.file.path);
    
    // Obtener la URL relativa para guardar en la base de datos
    const relativePath = path.relative(path.join(__dirname, '../'), optimizedPath);
    const imageUrl = `/${relativePath.replace(/\\/g, '/')}`;

    res.json({
      success: true,
      imageUrl: imageUrl,
      message: 'Imagen subida y optimizada correctamente'
    });
  } catch (error) {
    console.error('Error al subir imagen:', error);
    res.status(500).json({ 
      message: 'Error al procesar la imagen', 
      error: error.message 
    });
  }
});

module.exports = router;
