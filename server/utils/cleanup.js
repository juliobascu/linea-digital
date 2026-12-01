const Menu = require('../models/Menu');
const { deleteImage } = require('./imageProcessor');
const path = require('path');

/**
 * Elimina menús del día anterior y sus imágenes asociadas
 * Se ejecuta automáticamente cada día
 */
const cleanupOldMenus = async () => {
  try {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Buscar menús anteriores a hoy
    const oldMenus = await Menu.find({
      date: { $lt: today }
    });

    console.log(`🧹 Limpiando ${oldMenus.length} menús antiguos...`);

    let deletedCount = 0;
    let imageDeletedCount = 0;

    for (const menu of oldMenus) {
      // Eliminar imagen si existe
      if (menu.photo && !menu.photo.startsWith('http')) {
        // Es una ruta local, no una URL
        const imagePath = path.join(__dirname, '../', menu.photo);
        if (deleteImage(imagePath)) {
          imageDeletedCount++;
        }
      }

      // Eliminar menú de la base de datos
      await Menu.findByIdAndDelete(menu._id);
      deletedCount++;
    }

    console.log(`✅ Limpieza completada: ${deletedCount} menús eliminados, ${imageDeletedCount} imágenes eliminadas`);
    
    return {
      menusDeleted: deletedCount,
      imagesDeleted: imageDeletedCount
    };
  } catch (error) {
    console.error('❌ Error en limpieza de menús:', error);
    throw error;
  }
};

module.exports = { cleanupOldMenus };
