const mongoose = require('mongoose');

const carouselConfigSchema = new mongoose.Schema({
  // Tiempo de cambio automático en milisegundos
  autoSlideInterval: {
    type: Number,
    default: 5000, // 5 segundos por defecto
    min: 2000, // Mínimo 2 segundos
    max: 30000 // Máximo 30 segundos
  },
  // Mostrar indicadores de puntos
  showIndicators: {
    type: Boolean,
    default: true
  },
  // Tipo de animación
  animationType: {
    type: String,
    enum: ['fade', 'slide'],
    default: 'fade'
  },
  // Altura máxima en móviles (px)
  mobileMaxHeight: {
    type: Number,
    default: 150,
    min: 100,
    max: 300
  },
  // Altura máxima en tablets (px)
  tabletMaxHeight: {
    type: Number,
    default: 200,
    min: 150,
    max: 400
  },
  // Altura máxima en escritorio (px)
  desktopMaxHeight: {
    type: Number,
    default: 300,
    min: 200,
    max: 500
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  // Solo un documento de configuración
  collection: 'carouselconfig'
});

// Actualizar updatedAt antes de guardar
carouselConfigSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Método estático para obtener o crear la configuración
carouselConfigSchema.statics.getConfig = async function() {
  let config = await this.findOne();
  if (!config) {
    config = await this.create({});
  }
  return config;
};

module.exports = mongoose.model('CarouselConfig', carouselConfigSchema);
