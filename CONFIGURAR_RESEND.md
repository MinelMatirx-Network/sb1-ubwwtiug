# Guía para Configurar Resend (Sistema de Emails)

## IMPORTANTE: Configuración Obligatoria

**ANTES de usar el sistema de pagos (VIP, VIP+, Coins)**, DEBES configurar Resend para que los usuarios reciban emails de confirmación. Sin esto, los emails NO se enviarán aunque el sistema diga que todo salió bien.

## Solución al Error "Failed to fetch" o Emails que no llegan

Si ves el error **"Failed to fetch"** al probar el envío de emails, o si los pagos se procesan pero no llegan emails a los usuarios, sigue estos pasos:

---

## Paso 1: Crear Cuenta en Resend

1. Ve a [resend.com/signup](https://resend.com/signup)
2. Crea una cuenta gratuita (gratis hasta 3,000 emails/mes)
3. Verifica tu email

## Paso 2: Obtener API Key

1. Una vez dentro de Resend, ve a **API Keys** en el menú lateral
2. Haz clic en **"Create API Key"**
3. Dale un nombre (ejemplo: "InstanSex Production")
4. Copia la API Key que se genera (empieza con `re_...`)
5. **IMPORTANTE:** Guárdala en un lugar seguro, solo la verás una vez

## Paso 3: Configurar en el Panel de Admin

1. Ve al **Panel de Admin** en tu aplicación
2. Selecciona la pestaña **"SMTP"**
3. Activa el checkbox **"Activar envío de correos SMTP"**
4. En **Proveedor de Email** selecciona **"Resend (Recomendado)"**
5. Pega tu **API Key** en el campo correspondiente
6. En **Email Remitente** usa: `onboarding@resend.dev`
7. En **Nombre Remitente** pon: `InstanSex`
8. Haz clic en **"Guardar Configuración"**
9. Espera la confirmación de que se guardó
10. Ahora haz clic en **"Enviar Email de Prueba"**

## Paso 4: Verificar Email

Revisa tu bandeja de entrada (y la carpeta de spam) del email con el que iniciaste sesión como admin. Deberías recibir un email de prueba con el asunto "🧪 Prueba de Configuración SMTP - InstanSex".

---

## ¿Por qué usar onboarding@resend.dev?

- Es un email de prueba proporcionado por Resend
- Funciona inmediatamente sin necesidad de verificar dominio
- Perfecto para probar que todo funciona

## Configuración con Tu Propio Dominio (Opcional)

Si quieres usar tu propio email (ejemplo: noreply@tudominio.com):

1. Ve a **Domains** en el panel de Resend
2. Haz clic en **"Add Domain"**
3. Ingresa tu dominio (ejemplo: tudominio.com)
4. Resend te dará unos registros DNS que debes agregar en tu proveedor de dominio
5. Espera a que se verifique (puede tomar unos minutos)
6. Una vez verificado, puedes usar cualquier email de ese dominio como remitente

---

## Solución de Problemas

### Error: "Failed to fetch"

**Causa:** No has guardado la configuración antes de enviar el email de prueba.

**Solución:**
1. Asegúrate de hacer clic en **"Guardar Configuración"** primero
2. Espera la confirmación de que se guardó
3. Luego intenta enviar el email de prueba

### Error: "Email settings not configured"

**Causa:** La configuración no se guardó en la base de datos.

**Solución:**
1. Verifica que todos los campos requeridos estén llenos
2. Intenta guardar nuevamente
3. Refresca la página e intenta de nuevo

### Error: "Resend API key not configured"

**Causa:** La API Key no está guardada o es inválida.

**Solución:**
1. Verifica que la API Key esté correcta (debe empezar con `re_`)
2. No debe tener espacios al principio o al final
3. Crea una nueva API Key en Resend si es necesario

### Email no llega

**Posibles causas:**
1. El email está en la carpeta de spam
2. El remitente no está verificado (si no usas onboarding@resend.dev)
3. La API Key es inválida o expiró

**Solución:**
1. Revisa la carpeta de spam
2. Usa `onboarding@resend.dev` como remitente para probar
3. Verifica los logs en la consola del navegador (F12)

---

## Emails que se Envían Automáticamente

Una vez configurado Resend, estos emails se enviarán automáticamente:

### 1. Confirmación de Email (Actualmente deshabilitado)
- Se envía al registrarse

### 2. Reseteo de Contraseña
- Se envía cuando un usuario solicita resetear su contraseña

### 3. Pago Pendiente
- Se envía cuando un usuario compra VIP, VIP+ o Coins
- Informa que el pago está en revisión

### 4. Pago Aprobado
- **VIP Aprobado:** Se envía cuando el admin aprueba una compra de VIP
- **VIP+ Aprobado:** Se envía cuando el admin aprueba una compra de VIP+
- **Coins Aprobadas:** Se envía cuando el admin aprueba una compra de Coins

---

## Límites de Resend (Plan Gratuito)

- **3,000 emails/mes** gratis
- Suficiente para la mayoría de aplicaciones pequeñas/medianas
- Si necesitas más, puedes actualizar a un plan de pago

---

## Soporte

Si tienes problemas, revisa:
1. La consola del navegador (F12 > Console) para ver errores detallados
2. Los logs en la función edge de Supabase
3. El dashboard de Resend para ver si los emails se están enviando

---

¡Listo! Tu sistema de emails debería estar funcionando ahora. 🎉
