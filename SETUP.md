# 🚀 Guía de Configuración Rápida

## Paso 1: Instalar MongoDB

### Opción A: MongoDB Local
1. Descarga MongoDB desde [mongodb.com](https://www.mongodb.com/try/download/community)
2. Instala MongoDB en tu sistema
3. Inicia el servicio de MongoDB

### Opción B: MongoDB Atlas (Cloud - Recomendado)
1. Crea una cuenta gratuita en [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Crea un cluster gratuito
3. Obtén la cadena de conexión (connection string)
4. Usa esa cadena en el archivo `.env`

## Paso 2: Configurar Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto:

```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/menu-diario
JWT_SECRET=tu_secreto_super_seguro_cambiar_en_produccion
```

**Para MongoDB Atlas**, usa:
```env
MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/menu-diario
```

## Paso 3: Instalar Dependencias

```bash
npm run install-all
```

O manualmente:
```bash
npm install
cd client
npm install
cd ..
```

## Paso 4: Ejecutar la Aplicación

```bash
npm run dev
```

Esto iniciará:
- **Backend**: http://localhost:3001
- **Frontend**: http://localhost:5173

## Paso 5: Usar la Aplicación

1. Abre tu navegador en http://localhost:5173
2. Regístrate con un nuevo usuario
3. Crea tu primer menú del día
4. Explora los menús de otros usuarios
5. Califica los menús con estrellas

## 🔧 Solución de Problemas

### Error: "Cannot connect to MongoDB"
- Verifica que MongoDB esté corriendo
- Revisa la cadena de conexión en `.env`
- Para MongoDB Atlas, asegúrate de agregar tu IP a la whitelist

### Error: "Port already in use"
- Cambia el puerto en `.env` (PORT=3002)
- O cierra la aplicación que está usando el puerto

### Error al instalar dependencias
- Asegúrate de tener Node.js v16 o superior
- Intenta eliminar `node_modules` y `package-lock.json` y reinstalar

## 📝 Notas Importantes

- Cada usuario puede publicar **solo un menú por día**
- Los menús se ordenan automáticamente por calificación (más estrellas = más arriba)
- Las fotos se suben mediante URL (por ahora)
- El sistema de autenticación usa JWT tokens
