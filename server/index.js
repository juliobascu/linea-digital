const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const cron = require('node-cron');
const { cleanupOldMenus } = require('./utils/cleanup');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos (para imágenes)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Conexión a MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/menu-diario';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('✅ Conectado a MongoDB'))
  .catch(err => {
    console.error('❌ Error al conectar a MongoDB:', err);
    console.log('💡 Asegúrate de tener MongoDB corriendo o configura MONGODB_URI en .env');
  });

// Rutas
app.use('/api/auth', require('./routes/auth'));
app.use('/api/menus', require('./routes/menus'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/subscriptions', require('./routes/subscriptions'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/advertisements', require('./routes/advertisements'));

// Ruta de prueba
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Servidor funcionando correctamente' });
});

// Manejo de errores
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ message: 'Error interno del servidor', error: err.message });
});

const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '0.0.0.0'; // Escuchar en todas las interfaces

// Obtener la IP local para mostrar en la consola
const os = require('os');
const networkInterfaces = os.networkInterfaces();
let localIP = 'localhost';

Object.keys(networkInterfaces).forEach((interfaceName) => {
  networkInterfaces[interfaceName].forEach((iface) => {
    if (iface.family === 'IPv4' && !iface.internal) {
      if (iface.address.startsWith('192.168.') || 
          iface.address.startsWith('10.') || 
          iface.address.startsWith('172.')) {
        localIP = iface.address;
      }
    }
  });
});

app.listen(PORT, HOST, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
  console.log(`📱 API disponible en:`);
  console.log(`   - http://localhost:${PORT}/api (local)`);
  console.log(`   - http://${localIP}:${PORT}/api (red local)`);
  
  // Programar limpieza automática cada día a las 2:00 AM
  // Esto elimina los menús del día anterior
  cron.schedule('0 2 * * *', async () => {
    console.log('🕐 Iniciando limpieza automática de menús antiguos...');
    try {
      await cleanupOldMenus();
    } catch (error) {
      console.error('Error en limpieza automática:', error);
    }
  }, {
    timezone: "America/Santiago" // Zona horaria de Santiago de Chile
  });
  
  console.log('⏰ Limpieza automática programada para las 2:00 AM diariamente');
});
