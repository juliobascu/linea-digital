# Acceso desde Otros Dispositivos

## Configuración para Acceso en Red Local

### 1. Encontrar tu IP Local

**Windows:**
```bash
ipconfig
```
Busca la dirección IPv4 que empiece con `192.168.` o `10.` (ejemplo: `192.168.1.91`)

**Mac/Linux:**
```bash
ifconfig
# o
ip addr
```

### 2. Iniciar el Servidor

```bash
npm run dev
```

El servidor mostrará en la consola:
- URL local: `http://localhost:5173`
- URL red local: `http://TU_IP:5173` (ejemplo: `http://192.168.1.91:5173`)

### 3. Acceder desde Otro Dispositivo

1. Asegúrate de que ambos dispositivos estén en la **misma red WiFi**
2. Desde el otro dispositivo, abre el navegador
3. Ingresa la URL: `http://TU_IP:5173`
   - Ejemplo: `http://192.168.1.91:5173`

### 4. Configurar Firewall (Windows)

Si no puedes acceder, puede ser un problema del firewall:

1. Abre **Windows Defender Firewall**
2. Ve a **Configuración avanzada**
3. Crea reglas de entrada para:
   - Puerto **5173** (Vite/Cliente)
   - Puerto **3001** (Servidor API)

O ejecuta estos comandos en PowerShell como Administrador:

```powershell
New-NetFirewallRule -DisplayName "Vite Dev Server" -Direction Inbound -LocalPort 5173 -Protocol TCP -Action Allow
New-NetFirewallRule -DisplayName "API Server" -Direction Inbound -LocalPort 3001 -Protocol TCP -Action Allow
```

### 5. Verificar que Funciona

- El cliente debe cargar correctamente
- Las imágenes deben verse
- Las peticiones API deben funcionar

### Notas Importantes

- ✅ Ambos dispositivos deben estar en la misma red
- ✅ El firewall debe permitir los puertos 5173 y 3001
- ✅ El servidor debe estar corriendo antes de acceder
- ⚠️ Si cambias de red, la IP puede cambiar

### Solución de Problemas

**No puedo acceder:**
1. Verifica que ambos dispositivos estén en la misma red WiFi
2. Verifica que el firewall permita los puertos
3. Verifica que el servidor esté corriendo
4. Intenta desactivar temporalmente el firewall para probar

**Las imágenes no cargan:**
- Verifica que el servidor backend esté corriendo en el puerto 3001
- Verifica que el firewall permita el puerto 3001

**Error de conexión:**
- Verifica que la IP mostrada en la consola sea correcta
- Intenta usar la IP directamente en lugar del hostname
