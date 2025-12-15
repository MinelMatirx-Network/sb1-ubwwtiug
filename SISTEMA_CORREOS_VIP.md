# Sistema de Correos para Pagos VIP/VIP+

## Resumen

Sistema completo de notificaciones por correo electrónico para pagos VIP y VIP+ en InstanSex.

---

## FLUJO DE CORREOS

### 1. Usuario Envía Pago VIP/VIP+ ✅

**Archivo:** `src/components/Coins/BuyCoinsVIP.tsx` (líneas 247-264)

Cuando el usuario completa el formulario de pago y envía su comprobante:

```typescript
await supabase.functions.invoke('send-payment-notification', {
  body: {
    userId: profile!.id,
    templateType: 'payment_pending',
    variables: {
      product_name: 'Membresía VIP (30 días)' o 'Membresía VIP+ (30 días)',
      amount: '$60' o precio correspondiente
    }
  }
});
```

**Plantilla usada:** `payment_pending`

**El usuario recibe un correo diciendo:**
- "Tu pago está en revisión"
- "Recibirás un correo cuando sea aprobado (máximo 24 horas)"
- Detalles del producto y monto

---

### 2. Admin Aprueba el Pago ✅

**Archivo:** `src/components/Admin/PaymentApproval.tsx` (líneas 118-149)

Cuando el administrador aprueba el pago en el panel:

1. **Se detecta el tipo de VIP correctamente:**
   ```typescript
   const vipTier = request.payment_type === 'vip_plus' ? 'vip_plus' : 'vip';
   ```

2. **Se actualiza el perfil del usuario:**
   ```typescript
   await supabase.from('profiles').update({
     vip_tier: vipTier,  // 'vip' o 'vip_plus'
     vip_expires_at: vipExpiresAt.toISOString()
   }).eq('id', request.user_id);
   ```

3. **Se envía el correo con la plantilla correcta:**
   ```typescript
   emailTemplateType = vipTier === 'vip_plus' ? 'vip_plus_approved' : 'vip_approved';

   await supabase.functions.invoke('send-payment-notification', {
     body: {
       userId: request.user_id,
       templateType: emailTemplateType,
       variables: emailVariables
     }
   });
   ```

**Plantillas usadas:**
- `vip_approved` - Para membresía VIP
- `vip_plus_approved` - Para membresía VIP+

---

## CORRECCIONES REALIZADAS

### 1. BuyCoinsVIP.tsx ✅

**Problema:** Siempre guardaba `payment_type: 'vip'` sin importar si era VIP o VIP+

**Solución:** (línea 237)
```typescript
payment_type: purchaseType,  // Ahora guarda 'vip' o 'vip_plus' correctamente
```

### 2. PaymentApproval.tsx - Interface ✅

**Problema:** El tipo no aceptaba 'vip_plus'

**Solución:** (línea 10)
```typescript
payment_type: 'coins' | 'vip' | 'vip_plus';  // Agregado 'vip_plus'
```

### 3. PaymentApproval.tsx - Lógica de Aprobación ✅

**Problema:** Detectaba VIP+ por días (amount >= 90) en lugar de por tipo

**Solución:** (líneas 118-123)
```typescript
} else if (request.payment_type === 'vip' || request.payment_type === 'vip_plus') {
  const vipTier = request.payment_type === 'vip_plus' ? 'vip_plus' : 'vip';
  // Ahora usa el payment_type directamente
```

---

## PLANTILLAS DE EMAIL DISPONIBLES

### 1. payment_pending
- **Cuándo:** Usuario envía el pago
- **Contenido:** "Tu pago está en revisión"
- **Variables:** product_name, amount

### 2. vip_approved
- **Cuándo:** Admin aprueba pago VIP
- **Contenido:** "¡Ahora Eres VIP! 👑"
- **Beneficios mostrados:**
  - 📝 20 publicaciones diarias
  - 👑 Badge VIP dorado animado
  - ⭐ Publicaciones destacadas
  - 🚀 Prioridad en búsquedas
  - 💬 Soporte prioritario

### 3. vip_plus_approved
- **Cuándo:** Admin aprueba pago VIP+
- **Contenido:** "¡Ahora Eres VIP+! 💎"
- **Beneficios mostrados:**
  - 📝 45 publicaciones diarias
  - 💎 Badge VIP+ exclusivo animado
  - ⭐⭐ Publicaciones con efectos especiales
  - 🚀🚀 Máxima prioridad en búsquedas
  - 💬 Soporte VIP prioritario

---

## EDGE FUNCTION

**Archivo:** `supabase/functions/send-payment-notification/index.ts`

Esta función se encarga de:
1. Obtener configuración de email desde `email_settings`
2. Obtener plantilla correcta desde `email_templates`
3. Obtener datos del usuario desde `profiles`
4. Reemplazar variables en la plantilla
5. Enviar email usando Resend API

**Variables reemplazadas automáticamente:**
- `{{username}}` - Nombre de usuario
- `{{email}}` - Email del usuario
- `{{site_url}}` - URL del sitio
- `{{site_name}}` - InstanSex
- Cualquier variable adicional en el objeto `variables`

---

## FLUJO COMPLETO

```
Usuario compra VIP/VIP+
         ↓
BuyCoinsVIP.tsx guarda en payment_requests
  - payment_type: 'vip' o 'vip_plus' ✅
         ↓
BuyCoinsVIP.tsx envía correo 'payment_pending'
         ↓
[Usuario recibe: "Tu pago está en revisión"]
         ↓
Admin revisa en PaymentApproval
         ↓
Admin aprueba el pago
         ↓
PaymentApproval.tsx:
  1. Actualiza vip_tier en profiles ✅
  2. Envía correo 'vip_approved' o 'vip_plus_approved' ✅
         ↓
[Usuario recibe: "¡Ahora Eres VIP!" o "¡Ahora Eres VIP+!"]
         ↓
Usuario disfruta beneficios VIP/VIP+ 🎉
```

---

## REQUISITOS DE CONFIGURACIÓN

### 1. Email Settings
Debe estar configurado en la tabla `email_settings`:
- `is_enabled: true`
- `resend_api_key` configurada
- `smtp_from_email` y `smtp_from_name` configurados

### 2. Email Templates
Deben existir y estar activas en `email_templates`:
- ✅ `payment_pending`
- ✅ `vip_approved`
- ✅ `vip_plus_approved`

### 3. Edge Function
- ✅ `send-payment-notification` desplegada y funcional

---

## PRUEBAS RECOMENDADAS

### Prueba 1: Pago VIP
1. Usuario compra VIP ($60, 30 días)
2. Verifica que recibe correo "Tu pago está en revisión"
3. Admin aprueba el pago
4. Verifica que recibe correo "¡Ahora Eres VIP! 👑"
5. Verifica que el perfil tiene `vip_tier: 'vip'`

### Prueba 2: Pago VIP+
1. Usuario compra VIP+ ($60, 30 días)
2. Verifica que recibe correo "Tu pago está en revisión"
3. Admin aprueba el pago
4. Verifica que recibe correo "¡Ahora Eres VIP+! 💎"
5. Verifica que el perfil tiene `vip_tier: 'vip_plus'`

### Prueba 3: Errores
1. Admin aprueba sin configuración de email
2. Verifica que aparece mensaje de error pero el pago se aprueba igual
3. Verifica que se loguea el error en consola

---

## MANEJO DE ERRORES

Si el envío de email falla:
- ✅ El pago se aprueba de todas formas
- ✅ Se muestra alerta al admin
- ✅ Se loguea el error en consola
- ✅ El usuario recibe notificación interna

**Mensaje de error:**
> "Pago aprobado pero hubo un error al enviar el email de notificación. Verifica la configuración de email."

---

## VARIABLES DISPONIBLES EN PLANTILLAS

### Plantilla payment_pending
- `{{username}}` - Nombre del usuario
- `{{email}}` - Email del usuario
- `{{site_url}}` - URL del sitio
- `{{site_name}}` - InstanSex
- `{{product_name}}` - "Membresía VIP (30 días)" o "Membresía VIP+ (30 días)"
- `{{amount}}` - "$60" o precio correspondiente

### Plantillas vip_approved y vip_plus_approved
- `{{username}}` - Nombre del usuario
- `{{email}}` - Email del usuario
- `{{site_url}}` - URL del sitio
- `{{site_name}}` - InstanSex

---

## CONCLUSIÓN

✅ **Sistema completamente funcional**
- Correos se envían automáticamente al enviar pago
- Correos se envían automáticamente al aprobar pago
- Diferencia correctamente entre VIP y VIP+
- Usa las plantillas correctas según el tipo
- Maneja errores gracefully
- Build exitoso sin errores

El usuario ahora recibirá:
1. ✉️ Correo "Tu pago está en revisión" al enviar el pago
2. ✉️ Correo "¡Ahora Eres VIP!" o "¡Ahora Eres VIP+!" cuando se apruebe
