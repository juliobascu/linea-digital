const mongoose = require('mongoose');

const menuSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return today;
    }
  },
  photo: {
    type: String,
    required: true
  },
  dishes: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    }
  }],
  description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    },
    ratings: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      stars: {
        type: Number,
        min: 1,
        max: 5,
        required: true
      },
      createdAt: {
        type: Date,
        default: Date.now
      }
    }]
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Índice para asegurar un menú por día por usuario
menuSchema.index({ userId: 1, date: 1 }, { unique: true });

// Actualizar updatedAt antes de guardar
menuSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Método para calcular rating promedio
menuSchema.methods.calculateRating = function() {
  if (this.rating.ratings.length === 0) {
    this.rating.average = 0;
    this.rating.count = 0;
    return;
  }
  
  const sum = this.rating.ratings.reduce((acc, r) => acc + r.stars, 0);
  this.rating.average = sum / this.rating.ratings.length;
  this.rating.count = this.rating.ratings.length;
};

module.exports = mongoose.model('Menu', menuSchema);
