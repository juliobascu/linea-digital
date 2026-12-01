// Función helper para obtener la URL base del servidor
export const getServerUrl = () => {
  // Si hay una variable de entorno, usarla (útil para producción)
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace('/api', '');
  }
  
  // Obtener el hostname actual
  const hostname = window.location.hostname;
  const port = window.location.port;
  
  // Si estamos en desarrollo y accedemos desde otro dispositivo
  // El hostname será la IP local, usar el mismo hostname para el API
  if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
    // Si estamos en el puerto de Vite (5173), usar el mismo hostname para el API en 3001
    return `http://${hostname}:3001`;
  }
  
  // Por defecto, usar localhost
  return 'http://localhost:3001';
};

// URL base del API
export const API_BASE_URL = `${getServerUrl()}/api`;
