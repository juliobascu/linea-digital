const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/menu-diario';

async function createAdmin() {
  try {
    // Conectar a MongoDB
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Conectado a MongoDB');

    // Datos del administrador (puedes cambiarlos)
    const adminData = {
      username: 'admin',
      password: 'admin123', // Cambia esto por una contraseña segura
      businessName: 'Administrador',
      phone: '123456789',
      email: 'admin@menudiario.cl',
      role: 'admin'
    };

    // Verificar si ya existe un admin con ese username
    const existingAdmin = await User.findOne({ username: adminData.username });
    if (existingAdmin) {
      console.log('⚠️  Ya existe un usuario con ese nombre de usuario');
      console.log('Actualizando a administrador...');
      // Actualizar rol y contraseña
      existingAdmin.role = 'admin';
      existingAdmin.password = adminData.password; // El hook pre('save') lo hasheará automáticamente
      existingAdmin.businessName = adminData.businessName;
      existingAdmin.phone = adminData.phone;
      existingAdmin.email = adminData.email;
      await existingAdmin.save();
      console.log('✅ Usuario actualizado a administrador');
      console.log('\n📋 Credenciales:');
      console.log(`   Usuario: ${adminData.username}`);
      console.log(`   Contraseña: ${adminData.password}`);
      await mongoose.disconnect();
      return;
    }

    // Crear el administrador
    // No hasheamos la contraseña aquí, el hook pre('save') lo hará automáticamente
    const admin = new User({
      ...adminData
    });

    await admin.save();
    console.log('✅ Administrador creado exitosamente');
    console.log('\n📋 Credenciales:');
    console.log(`   Usuario: ${adminData.username}`);
    console.log(`   Contraseña: ${adminData.password}`);
    console.log('\n⚠️  IMPORTANTE: Cambia la contraseña después del primer inicio de sesión');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error al crear administrador:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

// Ejecutar el script
createAdmin();
