const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

/**
 * Procesa y optimiza una imagen
 * Redimensiona a máximo 1200px de ancho y comprime a calidad media
 */
const processImage = async (imagePath) => {
  try {
    const outputPath = imagePath.replace(path.extname(imagePath), '_optimized.jpg');
    
    await sharp(imagePath)
      .resize(1200, null, {
        withoutEnlargement: true,
        fit: 'inside'
      })
      .jpeg({
        quality: 75, // Calidad media
        progressive: true
      })
      .toFile(outputPath);

    // Eliminar imagen original
    fs.unlinkSync(imagePath);

    return outputPath;
  } catch (error) {
    console.error('Error procesando imagen:', error);
    throw error;
  }
};

/**
 * Elimina un archivo de imagen
 */
const deleteImage = (imagePath) => {
  try {
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error eliminando imagen:', error);
    return false;
  }
};

module.exports = {
  processImage,
  deleteImage
};
