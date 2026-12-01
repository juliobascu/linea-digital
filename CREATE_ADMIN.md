# 👤 Crear Usuario Administrador

Hay varias formas de crear un usuario administrador en MongoDB:

## Método 1: Script Automático (Recomendado)

Ejecuta el siguiente comando en la raíz del proyecto:

```bash
npm run create-admin
```

Esto creará un usuario administrador con:
- **Usuario:** `admin`
- **Contraseña:** `admin123`
- **Negocio:** `Administrador`
- **Teléfono:** `123456789`
- **Email:** `julio.bascunan@navigram.cl`

⚠️ **IMPORTANTE:** Cambia la contraseña después del primer inicio de sesión.

### Personalizar el Admin

Si quieres cambiar los datos del administrador, edita el archivo `server/scripts/createAdmin.js` y modifica las variables en `adminData`.

## Método 2: MongoDB Compass (Interfaz Gráfica)

1. Abre MongoDB Compass
2. Conéctate a tu base de datos (`menu-diario`)
3. Ve a la colección `users`
4. Haz clic en "Insert Document"
5. Inserta el siguiente documento:

```json
{
  "username": "admin",
  "password": "$2a$10$TuHashAqui", // Necesitas generar el hash con bcrypt
  "businessName": "Administrador",
  "phone": "123456789",
  "email": "admin@menudiario.cl",
  "role": "admin",
  "createdAt": new Date()
}
```

⚠️ **Nota:** Necesitas generar el hash de la contraseña con bcrypt. Es más fácil usar el script.

## Método 3: MongoDB Shell (mongosh)

1. Abre MongoDB Shell
2. Conéctate a tu base de datos:

```javascript
use menu-diario
```

3. Ejecuta el siguiente código (necesitas tener bcrypt instalado o generar el hash de otra forma):

```javascript
// Primero necesitas generar el hash de la contraseña
// Puedes usar un script de Node.js o usar el script createAdmin.js

db.users.insertOne({
  username: "admin",
  password: "$2a$10$TuHashAqui", // Hash de bcrypt para "admin123"
  businessName: "Administrador",
  phone: "123456789",
  email: "admin@menudiario.cl",
  role: "admin",
  createdAt: new Date()
})
```

## Método 4: Crear desde la Aplicación (Primer Usuario)

Si no tienes ningún usuario aún, puedes:

1. Registrarte normalmente desde la aplicación
2. Luego usar MongoDB Compass o el script para cambiar el rol a `admin`

En MongoDB Compass, busca tu usuario y cambia:
```json
{
  "role": "admin"
}
```

## Verificar que el Admin Funciona

1. Inicia sesión con las credenciales del administrador
2. Deberías ver el botón "⚙️ Admin" en el header
3. Haz clic en él para acceder al panel de administración

## Cambiar Contraseña del Admin

Puedes cambiar la contraseña desde la aplicación o actualizando directamente en MongoDB:

```javascript
// En MongoDB Shell
use menu-diario
db.users.updateOne(
  { username: "admin" },
  { $set: { password: "$2a$10$NuevoHashAqui" } }
)
```

O simplemente ejecuta el script `create-admin` nuevamente con una nueva contraseña.

---

**Recomendación:** Usa el Método 1 (script automático) ya que genera el hash de la contraseña correctamente.
