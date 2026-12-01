const { MercadoPagoConfig, Preference } = require('mercadopago');

if (!process.env.MP_ACCESS_TOKEN) {
  console.warn(
    '⚠️ MP_ACCESS_TOKEN no está configurado en el archivo .env. ' +
    'Configura tu Access Token de Mercado Pago para habilitar la pasarela de pago.'
  );
}

// Cliente principal de Mercado Pago
const mpClient = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN || '',
  options: {
    timeout: 5000,
  },
});

// Helper para crear una instancia de Preference cuando se necesite
const createPreferenceClient = () => new Preference(mpClient);

module.exports = {
  mpClient,
  createPreferenceClient,
};

