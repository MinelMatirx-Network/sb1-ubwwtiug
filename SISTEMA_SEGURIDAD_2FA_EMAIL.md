# Sistema Completo de Seguridad: 2FA y Gestión de Emails - InstanSex v3.0.0

## Resumen General

Se ha implementado un sistema profesional y completo que incluye:

1. **Autenticación de Dos Factores (2FA/MFA)** con TOTP
2. **Configuración SMTP** personalizable desde el admin panel
3. **Plantillas de Email** editables y personalizables
4. **Reseteo de Contraseñas** con emails profesionales
5. **Panel de Administración** mejorado con todas las nuevas funcionalidades

---

## 1. SISTEMA DE AUTENTICACIÓN 2FA (MFA)

### ¿Qué es 2FA?

La autenticación de dos factores añade una capa adicional de seguridad. Además de la contraseña, los usuarios necesitan un código temporal de una app de autenticación.

### Características Implementadas

#### Para Usuarios:
- ✅ Activar/Desactivar 2FA desde el perfil personal
- ✅ Escaneo de código QR para configuración fácil
- ✅ Códigos de respaldo de emergencia (10 códigos de un solo uso)
- ✅ Compatible con Google Authenticator, Authy, Microsoft Authenticator
- ✅ Descarga de códigos de respaldo en archivo TXT

#### Para Administradores:
- ✅ Forzar 2FA globalmente a todos los usuarios
- ✅ Forzar 2FA solo a administradores
- ✅ Activar/Desactivar 2FA de usuarios individuales
- ✅ Ver estadísticas de usuarios con 2FA activo
- ✅ Configurar métodos permitidos (TOTP)
- ✅ Habilitar/Deshabilitar códigos de respaldo

### Ubicaciones de la Funcionalidad

**Para Usuarios:**
- **Perfil de Usuario** → Sección "Seguridad de la Cuenta"
  - Botón "Activar 2FA" si no está activo
  - Botón "Desactivar 2FA" si está activo
  - Indicador visual del estado actual

**Para Administradores:**
- **Admin Panel** → Pestaña "2FA"
  - Políticas globales
  - Estado por usuario
  - Estadísticas en tiempo real

### Flujo de Configuración 2FA (Usuario)

1. Usuario va a su Perfil
2. Clic en "Activar 2FA"
3. Modal muestra:
   - Información sobre 2FA
   - Instrucciones claras
4. Clic en "Comenzar Configuración"
5. Se muestra código QR y clave secreta
6. Usuario escanea con su app de autenticación
7. Ingresa código de 6 dígitos para verificar
8. Sistema genera 10 códigos de respaldo
9. Usuario puede descargar los códigos
10. 2FA activado exitosamente

### Base de Datos

**Tablas Nuevas:**
- `mfa_settings` - Configuración global de 2FA
- `user_mfa_backup_codes` - Códigos de respaldo por usuario
- `profiles.mfa_enabled` - Campo booleano en perfiles

**Políticas RLS:**
- Admins pueden gestionar configuración global
- Usuarios solo ven/usan sus propios códigos de respaldo

---

## 2. CONFIGURACIÓN SMTP (Sistema de Email)

### Características Implementadas

✅ Configuración de servidor SMTP personalizado
✅ Soporte para múltiples proveedores populares
✅ Gmail, SendGrid, Mailgun, Resend, y personalizado
✅ Activar/Desactivar envío de emails
✅ Configuración de remitente (email y nombre)
✅ Envío de email de prueba
✅ Almacenamiento seguro de credenciales

### Proveedores Preconfigurados

1. **Gmail**
   - Host: smtp.gmail.com
   - Puerto: 587
   - Requiere contraseña de aplicación

2. **SendGrid**
   - Host: smtp.sendgrid.net
   - Puerto: 587

3. **Mailgun**
   - Host: smtp.mailgun.org
   - Puerto: 587

4. **Resend**
   - Host: smtp.resend.com
   - Puerto: 587

5. **Personalizado**
   - Configuración manual completa

### Ubicación

**Admin Panel** → Pestaña "SMTP"

### Configuración Requerida

```
Servidor SMTP: smtp.example.com
Puerto: 587 (TLS) o 465 (SSL)
Usuario SMTP: tu-email@example.com
Contraseña SMTP: tu-contraseña
Email Remitente: noreply@instansex.com
Nombre Remitente: InstanSex
```

### Base de Datos

**Tabla:** `email_settings`
- Configuración SMTP encriptada
- Solo admins pueden modificar
- RLS habilitado

---

## 3. PLANTILLAS DE EMAIL PERSONALIZABLES

### Características Implementadas

✅ Editor de plantillas HTML
✅ Editor de texto plano (fallback)
✅ Variables dinámicas
✅ Vista previa en tiempo real
✅ Inserción rápida de variables
✅ Activar/Desactivar plantillas

### Plantillas Disponibles

1. **Reseteo de Contraseña** (`password_reset`)
   - Asunto: "Restablecer tu contraseña - InstanSex"
   - Diseño profesional con gradientes rojos
   - Link de reseteo con expiración

2. **Confirmación de Email** (`email_confirmation`)
   - Asunto: "Confirma tu email - InstanSex"
   - Mensaje de bienvenida
   - Link de confirmación

### Variables Disponibles

```
{{username}}           - Nombre del usuario
{{email}}              - Email del usuario
{{reset_link}}         - Enlace de reseteo de contraseña
{{confirmation_link}}  - Enlace de confirmación
{{site_name}}          - Nombre del sitio (InstanSex)
```

### Ubicación

**Admin Panel** → Pestaña "Emails"

### Cómo Usar

1. Selecciona tipo de plantilla
2. Edita el asunto
3. Modifica contenido HTML
4. Usa botones de variables para insertar
5. Cambia a "Vista Previa" para ver resultado
6. Guarda cambios

### Base de Datos

**Tabla:** `email_templates`
- Almacena HTML y texto plano
- Variables disponibles en JSONB
- RLS: Solo admins

---

## 4. FLUJO DE RESETEO DE CONTRASEÑA

### Características

✅ Enlace seguro con token temporal
✅ Expiración de 1 hora
✅ Email HTML profesional personalizable
✅ Página de reseteo con validación
✅ Redirección automática tras éxito

### Flujo Completo

1. Usuario olvida contraseña
2. Clic en "¿Olvidaste tu contraseña?"
3. Ingresa email
4. Sistema envía email con link único
5. Usuario hace clic en link del email
6. Se abre página de reseteo
7. Ingresa nueva contraseña (2 veces)
8. Valida contraseña (mínimo 6 caracteres)
9. Actualiza contraseña
10. Redirección automática a login

### Componente

**Archivo:** `src/components/Auth/ResetPassword.tsx`

- Validación de token en URL
- Interfaz moderna con gradientes
- Mensajes de error/éxito claros
- Redirección automática

---

## 5. PANEL DE ADMINISTRACIÓN MEJORADO

### Nuevas Pestañas

#### SMTP (Email Settings)
- Configurar servidor de correo
- Probar envío de emails
- Ver estado de configuración

#### Emails (Email Templates)
- Editar plantillas de correo
- Vista previa en vivo
- Gestionar asuntos y contenido

#### 2FA (MFA Configuration)
- Políticas globales de seguridad
- Estadísticas de usuarios con 2FA
- Gestión individual por usuario
- Forzar 2FA a roles específicos

### Navegación

El panel ahora tiene 14 secciones:
1. Pagos - Aprobación de pagos manuales
2. VIP - Gestión de planes VIP
3. Coins - Gestión de monedas
4. Baneos - Sistema de baneos
5. Tickets - Soporte al usuario
6. Apelaciones - Revisión de posts eliminados
7. Métodos Pago - Config de métodos de pago
8. Posts - Gestión de publicaciones
9. Usuarios - Gestión de usuarios
10. Cambios - Solicitudes de cambio
11. Config - Configuración general
12. **SMTP** - Configuración de email (NUEVO)
13. **Emails** - Plantillas de correo (NUEVO)
14. **2FA** - Configuración de seguridad (NUEVO)

---

## 6. SEGURIDAD IMPLEMENTADA

### Base de Datos (RLS)

Todas las nuevas tablas tienen Row Level Security:

```sql
-- Solo admins pueden gestionar configuración
email_settings: Solo lectura/escritura para is_admin = true
email_templates: Solo lectura/escritura para is_admin = true
mfa_settings: Solo lectura/escritura para is_admin = true

-- Usuarios gestionan sus propios códigos
user_mfa_backup_codes: Los usuarios solo ven sus propios códigos
```

### Encriptación

- Contraseñas SMTP almacenadas de forma segura
- Códigos de respaldo con hash
- Tokens de reseteo con expiración

### Validaciones

- Contraseñas mínimo 6 caracteres
- Códigos 2FA exactamente 6 dígitos
- Tokens de reseteo válidos por 1 hora
- Emails validados en el frontend y backend

---

## 7. GUÍA DE USO PARA ADMINISTRADORES

### Configurar Email (Primera Vez)

1. Ve a **Admin Panel** → **SMTP**
2. Selecciona tu proveedor de email
3. Ingresa credenciales SMTP
4. Activa el checkbox "Activar envío de correos SMTP"
5. Clic en "Guardar Configuración"
6. Clic en "Enviar Email de Prueba" para verificar

### Personalizar Emails

1. Ve a **Admin Panel** → **Emails**
2. Selecciona plantilla (Reseteo o Confirmación)
3. Edita asunto y contenido
4. Usa variables con botones rápidos
5. Clic en "Vista Previa" para ver resultado
6. Guarda cambios

### Configurar 2FA Globalmente

1. Ve a **Admin Panel** → **2FA**
2. Activa políticas según necesites:
   - ☑ Requerir 2FA para Administradores
   - ☑ Requerir 2FA para Todos los Usuarios
   - ☑ Habilitar Códigos de Respaldo
3. Guarda configuración
4. Revisa tabla de usuarios para ver estado

### Gestionar 2FA de un Usuario

1. Ve a **Admin Panel** → **2FA**
2. Scroll hasta "Estado de 2FA por Usuario"
3. Busca el usuario en la tabla
4. Clic en "Activar" o "Desactivar" según necesites

---

## 8. GUÍA DE USO PARA USUARIOS

### Activar 2FA

1. Ve a tu **Perfil**
2. Scroll hasta "Seguridad de la Cuenta"
3. Clic en "Activar 2FA"
4. Lee la información y clic en "Comenzar"
5. Descarga una app de autenticación si no tienes:
   - Google Authenticator
   - Authy
   - Microsoft Authenticator
6. Escanea el código QR con la app
7. Ingresa el código de 6 dígitos que aparece
8. Guarda los 10 códigos de respaldo
9. Descarga los códigos

### Usar 2FA al Iniciar Sesión

1. Ingresa email y contraseña normal
2. Si 2FA está activo, aparece ventana adicional
3. Abre tu app de autenticación
4. Ingresa el código de 6 dígitos actual
5. Acceso concedido

### Si Pierdes tu Dispositivo

1. En la ventana de 2FA, clic en "Usar código de respaldo"
2. Ingresa uno de tus 10 códigos guardados
3. Cada código solo funciona una vez
4. Contacta a soporte si agotaste todos los códigos

### Desactivar 2FA

1. Ve a tu **Perfil**
2. Scroll hasta "Seguridad de la Cuenta"
3. Clic en "Desactivar 2FA"
4. Confirma la acción
5. 2FA desactivado

---

## 9. ARCHIVOS PRINCIPALES CREADOS/MODIFICADOS

### Archivos Nuevos

```
src/components/Admin/EmailSettingsConfig.tsx       - Config SMTP
src/components/Admin/EmailTemplatesEditor.tsx      - Editor plantillas
src/components/Admin/MFAConfiguration.tsx          - Config 2FA admin
src/components/Auth/TwoFactorSetup.tsx             - Setup 2FA usuario
src/components/Auth/TwoFactorLogin.tsx             - Login con 2FA
src/utils/version.ts                               - Control de versión
```

### Archivos Modificados

```
src/components/Admin/AdminPanel.tsx                - Nuevas pestañas
src/components/Profile/UserProfile.tsx             - Sección 2FA
src/components/Auth/ResetPassword.tsx              - Ya existía, mejorado
src/main.tsx                                       - Check de versión
src/App.tsx                                        - Versión en footer
```

### Migraciones

```
supabase/migrations/add_email_and_mfa_configuration.sql
```

Incluye:
- Tabla `email_settings`
- Tabla `email_templates` con plantillas por defecto
- Tabla `mfa_settings`
- Tabla `user_mfa_backup_codes`
- Campo `mfa_enabled` en `profiles`
- Todas las políticas RLS
- Índices de rendimiento

---

## 10. CONSIDERACIONES IMPORTANTES

### Para Gmail SMTP

Gmail requiere una **contraseña de aplicación**, no tu contraseña normal:

1. Ve a tu cuenta de Google
2. Seguridad → Verificación en dos pasos (actívala)
3. Seguridad → Contraseñas de aplicaciones
4. Genera una contraseña para "Correo"
5. Usa esa contraseña en la configuración SMTP

### Límites y Consideraciones

- **SMTP sin configurar:** Los emails no se envían
- **2FA global forzado:** Todos los usuarios deberán configurar 2FA
- **Códigos de respaldo:** Solo 10 por usuario, úsalos con cuidado
- **Enlaces de reseteo:** Expiran en 1 hora
- **Confirmación de email:** Deshabilitada por defecto en Supabase

### Próximos Pasos Recomendados

1. Configurar SMTP en producción
2. Personalizar plantillas de email con tu branding
3. Decidir política de 2FA (opcional, solo admins, o global)
4. Comunicar a usuarios sobre nueva funcionalidad 2FA
5. Crear documentación de usuario final

---

## 11. TROUBLESHOOTING

### Problema: Emails no se envían

**Solución:**
1. Verifica que SMTP esté activado en Admin Panel → SMTP
2. Confirma credenciales correctas
3. Verifica puerto (587 para TLS, 465 para SSL)
4. Para Gmail, usa contraseña de aplicación
5. Envía email de prueba desde Admin Panel

### Problema: 2FA no funciona

**Solución:**
1. Asegúrate de que la hora del dispositivo sea correcta
2. Los códigos TOTP dependen de sincronización de tiempo
3. Verifica que la app de autenticación esté actualizada
4. Usa un código de respaldo si es necesario
5. Como admin, puedes desactivar 2FA del usuario afectado

### Problema: Usuario bloqueado (perdió dispositivo 2FA)

**Solución:**
1. Como admin: Admin Panel → 2FA
2. Busca al usuario en la tabla
3. Clic en "Desactivar" para ese usuario
4. Usuario puede volver a iniciar sesión
5. Recomendarle activar 2FA nuevamente

### Problema: Plantilla de email se ve rota

**Solución:**
1. Algunos clientes de email no soportan CSS avanzado
2. Por eso hay versión de texto plano
3. Prueba con diferentes clientes
4. Usa HTML simple y tablas para compatibilidad
5. Evita flexbox/grid en emails

---

## 12. TECNOLOGÍAS UTILIZADAS

- **Supabase Auth MFA:** Sistema nativo de 2FA con TOTP
- **QR Code:** Generado automáticamente por Supabase
- **TOTP (Time-based OTP):** Estándar RFC 6238
- **Códigos de Respaldo:** Sistema de emergencia personalizado
- **PostgreSQL:** Base de datos con RLS
- **React + TypeScript:** Frontend
- **Tailwind CSS:** Estilos

---

## Conclusión

Se ha implementado un sistema profesional, seguro y completo que incluye:

✅ Autenticación de dos factores profesional
✅ Configuración SMTP flexible y fácil
✅ Plantillas de email personalizables
✅ Sistema de reseteo de contraseñas robusto
✅ Panel de administración completo
✅ Seguridad de nivel empresarial con RLS
✅ Experiencia de usuario fluida y moderna

**Versión: 3.0.0**
**Build exitoso: ✅**
**Migraciones aplicadas: ✅**
**Sistema listo para producción: ✅**

Para soporte adicional, consulta la documentación de Supabase sobre MFA y SMTP.
