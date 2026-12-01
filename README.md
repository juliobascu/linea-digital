# 🍽️ Menú Diario

Aplicación web móvil para que pequeñas empresas de comida compartan sus menús diarios de forma rápida y sencilla.

## ✨ Características

- 🔐 **Sistema de Autenticación**: Registro e inicio de sesión seguro
- 📱 **Diseño Móvil-First**: Optimizado para dispositivos móviles
- 📅 **Un Menú por Día**: Cada usuario puede publicar solo un menú por día (evita spam)
- ✏️ **Edición de Menús**: Los usuarios pueden editar su menú del día
- ⭐ **Sistema de Calificación**: Los usuarios pueden calificar menús con estrellas (1-5)
- 📊 **Ordenamiento Inteligente**: Los menús con más estrellas aparecen primero
- 📞 **Información de Contacto**: Cada menú muestra el teléfono del negocio
- 🖼️ **Fotos de Menús**: Cada menú puede incluir una foto
- 📋 **Múltiples Platos**: Cada menú puede tener varios platos con precios

## 🛠️ Tecnologías

### Backend
- **Node.js** + **Express**: Servidor REST API
- **MongoDB** + **Mongoose**: Base de datos
- **JWT**: Autenticación con tokens
- **bcryptjs**: Encriptación de contraseñas

### Frontend
- **React**: Framework de UI
- **Vite**: Build tool y dev server
- **Axios**: Cliente HTTP
- **CSS3**: Estilos responsive

## 📋 Prerrequisitos

- Node.js (v16 o superior)
- MongoDB (local o remoto)
- npm o yarn

## 🚀 Instalación

1. **Clonar o descargar el proyecto**

2. **Instalar dependencias del proyecto principal:**
```bash
npm install
```

3. **Instalar dependencias del cliente:**
```bash
cd client
npm install
cd ..
```

O ejecutar el comando que instala todo:
```bash
npm run install-all
```

4. **Configurar variables de entorno:**

Crea un archivo `.env` en la raíz del proyecto:
```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/menu-diario
JWT_SECRET=tu_secreto_super_seguro_cambiar_en_produccion
```

## 🏃 Ejecución

### Desarrollo

Para ejecutar tanto el servidor como el cliente en modo desarrollo:

```bash
npm run dev
```

Esto iniciará:
- **Backend**: http://localhost:3001
- **Frontend**: http://localhost:5173

### Ejecutar por separado

**Backend:**
```bash
npm run server
```

**Frontend:**
```bash
npm run client
```

## 📁 Estructura del Proyecto

```
menu-diario/
├── server/
│   ├── models/
│   │   ├── User.js          # Modelo de usuario
│   │   └── Menu.js          # Modelo de menú
│   ├── routes/
│   │   ├── auth.js          # Rutas de autenticación
│   │   └── menus.js         # Rutas de menús
│   ├── middleware/
│   │   └── auth.js          # Middleware de autenticación
│   └── index.js             # Servidor Express
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── MenuList.jsx
│   │   │   ├── MenuCard.jsx
│   │   │   ├── MenuModal.jsx
│   │   │   └── CreateMenu.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── utils/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── main.jsx
│   │   └── index.css
│   └── package.json
├── package.json
└── README.md
```

## 🔌 API Endpoints

### Autenticación

- `POST /api/auth/register` - Registrar nuevo usuario
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/me` - Obtener usuario actual

### Menús

- `GET /api/menus/today` - Obtener todos los menús del día (ordenados por rating)
- `GET /api/menus/:id` - Obtener un menú específico
- `POST /api/menus` - Crear o actualizar menú del día (requiere autenticación)
- `GET /api/menus/my/today` - Obtener mi menú del día (requiere autenticación)
- `POST /api/menus/:id/rate` - Calificar un menú (requiere autenticación)

## 📱 Uso

1. **Registro/Login**: Los usuarios deben registrarse o iniciar sesión
2. **Crear Menú**: Los usuarios autenticados pueden crear su menú del día
3. **Ver Menús**: Todos pueden ver los menús disponibles del día
4. **Calificar**: Los usuarios autenticados pueden calificar menús con estrellas
5. **Contactar**: Los usuarios pueden ver el teléfono y contactar directamente

## 🔒 Seguridad

- Contraseñas encriptadas con bcrypt
- Autenticación JWT
- Validación de datos en backend
- Un menú por día por usuario (previene spam)

## 🎨 Características de Diseño

- Diseño móvil-first responsive
- Interfaz moderna y limpia
- Gradientes y sombras para mejor UX
- Animaciones suaves
- Colores atractivos y profesionales

## 📝 Notas

- Las fotos se suben mediante URL (por ahora)
- Cada usuario puede publicar solo un menú por día
- Los menús se ordenan automáticamente por calificación
- El sistema de estrellas permite calificaciones de 1 a 5

## 🔮 Próximas Mejoras

- [ ] Subida de imágenes real (multer + almacenamiento)
- [ ] Búsqueda y filtros de menús
- [ ] Comentarios en menús
- [ ] Notificaciones
- [ ] Historial de menús anteriores
- [ ] Mapa con ubicación de negocios
- [ ] Sistema de favoritos

## 📝 Licencia

MIT

---

Desarrollado con ❤️ para pequeñas empresas de comida
