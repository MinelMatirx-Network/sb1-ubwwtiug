/*
  # Insertar Plantillas de Email con Diseños Modernos

  1. Plantillas Incluidas
    - password_reset - Reseteo de contraseña (azul)
    - email_confirmation - Confirmación de email (verde)
    - payment_pending - Pago pendiente (amarillo-naranja)
    - vip_approved - VIP aprobado (amarillo-naranja)
    - vip_plus_approved - VIP+ aprobado (rojo-naranja)
    - coins_approved - Coins aprobadas (verde esmeralda)

  2. Características
    - Diseños responsive y modernos
    - Gradientes atractivos
    - Compatible con todos los clientes de email
    - Variables dinámicas
*/

-- Plantilla de Reseteo de Contraseña
INSERT INTO email_templates (template_type, subject, html_content, text_content, variables, is_active)
VALUES (
  'password_reset',
  '🔐 Restablecer tu contraseña - InstanSex',
  '<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, ''Helvetica Neue'', Arial, sans-serif; background-color: #f3f4f6;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
    <div style="background: linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%); padding: 40px 30px; text-align: center;">
      <div style="background-color: rgba(255,255,255,0.2); width: 80px; height: 80px; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
        <div style="color: white; font-size: 40px;">🔐</div>
      </div>
      <h1 style="color: white; margin: 0; font-size: 28px; font-weight: bold;">Restablecer Contraseña</h1>
    </div>
    <div style="padding: 40px 30px;">
      <h2 style="color: #111827; margin: 0 0 20px 0; font-size: 24px;">Hola {{username}},</h2>
      <p style="color: #4B5563; font-size: 16px; line-height: 1.8; margin: 0 0 20px 0;">Recibimos una solicitud para restablecer la contraseña de tu cuenta en InstanSex.</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="{{reset_link}}" style="display: inline-block; background: linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%); color: white; padding: 16px 40px; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 16px;">Restablecer Contraseña</a>
      </div>
      <p style="color: #6B7280; font-size: 14px; line-height: 1.6;">Este enlace expirará en 1 hora. Si no solicitaste esto, ignora este correo.</p>
    </div>
    <div style="background-color: #F9FAFB; padding: 20px; text-align: center;">
      <p style="color: #9CA3AF; font-size: 12px; margin: 0;">© 2024 InstanSex</p>
    </div>
  </div>
</body>
</html>',
  'Hola {{username}}, Recibimos una solicitud para restablecer tu contraseña. Enlace: {{reset_link}} Expira en 1 hora.',
  '["username", "email", "reset_link", "site_name", "date"]'::jsonb,
  true
)
ON CONFLICT (template_type) DO UPDATE SET
  subject = EXCLUDED.subject,
  html_content = EXCLUDED.html_content,
  text_content = EXCLUDED.text_content,
  variables = EXCLUDED.variables,
  updated_at = now();

-- Plantilla de Confirmación de Email
INSERT INTO email_templates (template_type, subject, html_content, text_content, variables, is_active)
VALUES (
  'email_confirmation',
  '✉️ Confirma tu email - InstanSex',
  '<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, ''Helvetica Neue'', Arial, sans-serif; background-color: #f3f4f6;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
    <div style="background: linear-gradient(135deg, #10B981 0%, #059669 100%); padding: 40px 30px; text-align: center;">
      <div style="background-color: rgba(255,255,255,0.2); width: 80px; height: 80px; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
        <div style="color: white; font-size: 40px;">✉️</div>
      </div>
      <h1 style="color: white; margin: 0; font-size: 28px; font-weight: bold;">¡Bienvenido a InstanSex!</h1>
    </div>
    <div style="padding: 40px 30px;">
      <h2 style="color: #111827; margin: 0 0 20px 0; font-size: 24px;">Hola {{username}},</h2>
      <p style="color: #4B5563; font-size: 16px; line-height: 1.8; margin: 0 0 20px 0;">Gracias por registrarte. Para completar tu registro, confirma tu dirección de correo electrónico.</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="{{confirmation_link}}" style="display: inline-block; background: linear-gradient(135deg, #10B981 0%, #059669 100%); color: white; padding: 16px 40px; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 16px;">Confirmar Email</a>
      </div>
      <p style="color: #6B7280; font-size: 14px; line-height: 1.6;">Este enlace expirará en 24 horas.</p>
    </div>
    <div style="background-color: #F9FAFB; padding: 20px; text-align: center;">
      <p style="color: #9CA3AF; font-size: 12px; margin: 0;">© 2024 InstanSex</p>
    </div>
  </div>
</body>
</html>',
  'Hola {{username}}, Gracias por registrarte en InstanSex. Confirma tu email: {{confirmation_link}}',
  '["username", "email", "confirmation_link", "site_name"]'::jsonb,
  true
)
ON CONFLICT (template_type) DO UPDATE SET
  subject = EXCLUDED.subject,
  html_content = EXCLUDED.html_content,
  text_content = EXCLUDED.text_content,
  variables = EXCLUDED.variables,
  updated_at = now();

-- Plantilla de Pago Pendiente
INSERT INTO email_templates (template_type, subject, html_content, text_content, variables, is_active)
VALUES (
  'payment_pending',
  '⏳ Tu pago está siendo procesado - InstanSex',
  '<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, sans-serif; background-color: #1F2937;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
    <div style="background: linear-gradient(135deg, #F59E0B 0%, #EA580C 100%); padding: 45px 30px; text-align: center;">
      <div style="background-color: rgba(255,255,255,0.25); width: 90px; height: 90px; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 20px rgba(0,0,0,0.2);">
        <div style="color: white; font-size: 45px;">⏳</div>
      </div>
      <h1 style="color: white; margin: 0; font-size: 30px; font-weight: bold;">Pago Recibido</h1>
      <p style="color: rgba(255,255,255,0.95); margin: 10px 0 0 0; font-size: 17px;">Estamos procesando tu solicitud</p>
    </div>
    <div style="padding: 40px 30px;">
      <h2 style="color: #111827; margin: 0 0 20px 0; font-size: 24px;">¡Hola {{username}}!</h2>
      <p style="color: #4B5563; font-size: 16px; line-height: 1.8; margin: 0 0 25px 0;">Hemos recibido tu pago para <strong>{{product_name}}</strong> por <strong style="color: #EA580C;">{{amount}}</strong>.</p>
      <div style="background: linear-gradient(135deg, #FEF3C7 0%, #FED7AA 100%); border-left: 4px solid #F59E0B; padding: 20px; border-radius: 10px; margin: 25px 0;">
        <p style="color: #92400E; margin: 0; font-size: 15px; line-height: 1.7;"><strong>Estado:</strong> Verificando pago<br><strong>Tiempo:</strong> 4-8 horas<br><strong>Notificación:</strong> Te avisaremos cuando esté listo</p>
      </div>
      <div style="text-align: center; margin: 35px 0;">
        <a href="https://instansex.com" style="display: inline-block; background: linear-gradient(135deg, #F59E0B 0%, #EA580C 100%); color: white; padding: 16px 45px; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 16px; box-shadow: 0 4px 12px rgba(245, 158, 11, 0.35);">Ver Mi Cuenta</a>
      </div>
      <p style="color: #9CA3AF; font-size: 13px; text-align: center; margin: 25px 0 0 0;">Gracias por tu confianza</p>
    </div>
    <div style="background-color: #F9FAFB; padding: 25px; text-align: center;">
      <p style="color: #6B7280; font-size: 13px; margin: 0 0 5px 0;"><strong>InstanSex</strong></p>
      <p style="color: #9CA3AF; font-size: 11px; margin: 0;">© 2024 InstanSex</p>
    </div>
  </div>
</body>
</html>',
  'Hola {{username}}, Hemos recibido tu pago de {{amount}} para {{product_name}}. Te notificaremos cuando sea aprobado (4-8 horas).',
  '["username", "email", "product_name", "amount", "site_name"]'::jsonb,
  true
)
ON CONFLICT (template_type) DO UPDATE SET
  subject = EXCLUDED.subject,
  html_content = EXCLUDED.html_content,
  text_content = EXCLUDED.text_content,
  variables = EXCLUDED.variables,
  updated_at = now();

-- Plantilla VIP Aprobado (Amarillo-Naranja)
INSERT INTO email_templates (template_type, subject, html_content, text_content, variables, is_active)
VALUES (
  'vip_approved',
  '👑 ¡Bienvenido a VIP! - InstanSex',
  '<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, sans-serif; background-color: #1F2937;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
    <div style="background: linear-gradient(135deg, #EAB308 0%, #EA580C 100%); padding: 50px 30px; text-align: center; position: relative;">
      <div style="background: rgba(255,255,255,0.3); width: 100px; height: 100px; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 25px rgba(234, 179, 8, 0.4);">
        <div style="color: white; font-size: 50px;">👑</div>
      </div>
      <h1 style="color: white; margin: 0; font-size: 32px; font-weight: bold; text-shadow: 0 2px 8px rgba(0,0,0,0.2);">¡Ahora Eres VIP!</h1>
      <p style="color: rgba(255,255,255,0.95); margin: 10px 0 0 0; font-size: 18px;">Tu membresía ha sido activada</p>
    </div>
    <div style="padding: 40px 30px;">
      <h2 style="color: #111827; margin: 0 0 20px 0; font-size: 26px;">¡Felicidades {{username}}!</h2>
      <p style="color: #4B5563; font-size: 16px; line-height: 1.8; margin: 0 0 30px 0;">Tu pago ha sido aprobado y tu membresía <strong style="color: #EAB308;">VIP</strong> ya está activa.</p>
      <div style="background: linear-gradient(135deg, #FEF3C7 0%, #FED7AA 100%); border-radius: 14px; padding: 28px; margin: 30px 0;">
        <h3 style="color: #92400E; margin: 0 0 18px 0; font-size: 20px; text-align: center;">Beneficios VIP</h3>
        <div style="color: #92400E; font-size: 15px; line-height: 2;">
          <div style="margin: 10px 0;">📝 <strong>20 publicaciones diarias</strong></div>
          <div style="margin: 10px 0;">👑 <strong>Badge VIP dorado animado</strong></div>
          <div style="margin: 10px 0;">⭐ <strong>Publicaciones destacadas</strong></div>
          <div style="margin: 10px 0;">🚀 <strong>Prioridad en búsquedas</strong></div>
          <div style="margin: 10px 0;">💬 <strong>Soporte prioritario</strong></div>
        </div>
      </div>
      <div style="text-align: center; margin: 40px 0;">
        <a href="{{site_url}}" style="display: inline-block; background: linear-gradient(135deg, #EAB308 0%, #EA580C 100%); color: white; padding: 18px 50px; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 18px; box-shadow: 0 6px 18px rgba(234, 179, 8, 0.4);">Empezar Ahora</a>
      </div>
      <p style="color: #6B7280; font-size: 14px; text-align: center; margin: 30px 0 0 0;">Disfruta todos los beneficios VIP</p>
    </div>
    <div style="background-color: #F9FAFB; padding: 25px; text-align: center;">
      <p style="color: #6B7280; font-size: 13px; margin: 0 0 5px 0;"><strong>InstanSex VIP</strong></p>
      <p style="color: #9CA3AF; font-size: 11px; margin: 0;">© 2024 InstanSex</p>
    </div>
  </div>
</body>
</html>',
  'Hola {{username}}, ¡Tu membresía VIP ha sido activada! Beneficios: 20 publicaciones diarias, badge VIP dorado, publicaciones destacadas, prioridad en búsquedas y soporte prioritario. Visita: {{site_url}}',
  '["username", "email", "site_url", "site_name"]'::jsonb,
  true
)
ON CONFLICT (template_type) DO UPDATE SET
  subject = EXCLUDED.subject,
  html_content = EXCLUDED.html_content,
  text_content = EXCLUDED.text_content,
  variables = EXCLUDED.variables,
  updated_at = now();

-- Plantilla VIP+ Aprobado (Rojo-Naranja)
INSERT INTO email_templates (template_type, subject, html_content, text_content, variables, is_active)
VALUES (
  'vip_plus_approved',
  '💎 ¡Bienvenido a VIP+ PREMIUM! - InstanSex',
  '<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, sans-serif; background-color: #1F2937;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
    <div style="background: linear-gradient(135deg, #DC2626 0%, #EA580C 100%); padding: 50px 30px; text-align: center;">
      <div style="background: linear-gradient(135deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0.15) 100%); width: 110px; height: 110px; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; box-shadow: 0 10px 35px rgba(220, 38, 38, 0.5); border: 3px solid rgba(255,255,255,0.3);">
        <div style="color: white; font-size: 55px;">💎</div>
      </div>
      <h1 style="color: white; margin: 0; font-size: 36px; font-weight: bold; text-shadow: 0 2px 12px rgba(0,0,0,0.3);">¡Ahora Eres VIP+!</h1>
      <p style="color: rgba(255,255,255,0.95); margin: 10px 0 0 0; font-size: 20px; font-weight: 600;">La Membresía PREMIUM Definitiva</p>
    </div>
    <div style="padding: 40px 30px;">
      <h2 style="color: #111827; margin: 0 0 20px 0; font-size: 28px;">¡Felicidades {{username}}!</h2>
      <p style="color: #4B5563; font-size: 17px; line-height: 1.8; margin: 0 0 30px 0;">Tu pago ha sido aprobado y tu membresía <strong style="color: #DC2626;">VIP+ PREMIUM</strong> ya está activa.</p>
      <div style="background: linear-gradient(135deg, #FEE2E2 0%, #FED7AA 100%); border-radius: 16px; padding: 30px; margin: 30px 0; border: 2px solid #FCA5A5;">
        <h3 style="color: #991B1B; margin: 0 0 20px 0; font-size: 22px; text-align: center;">Beneficios VIP+ PREMIUM</h3>
        <div style="color: #991B1B; font-size: 16px; line-height: 2; font-weight: 500;">
          <div style="margin: 12px 0;">📝 <strong>45 publicaciones diarias</strong></div>
          <div style="margin: 12px 0;">💎 <strong>Badge VIP+ animado exclusivo</strong></div>
          <div style="margin: 12px 0;">✨ <strong>Efectos especiales únicos</strong></div>
          <div style="margin: 12px 0;">🚀 <strong>Máxima prioridad</strong></div>
          <div style="margin: 12px 0;">⚡ <strong>Destacado permanente</strong></div>
          <div style="margin: 12px 0;">👑 <strong>Soporte VIP+ instantáneo</strong></div>
          <div style="margin: 12px 0;">🎁 <strong>Funciones exclusivas</strong></div>
        </div>
      </div>
      <div style="text-align: center; margin: 40px 0;">
        <a href="{{site_url}}" style="display: inline-block; background: linear-gradient(135deg, #DC2626 0%, #EA580C 100%); color: white; padding: 20px 60px; text-decoration: none; border-radius: 14px; font-weight: bold; font-size: 20px; box-shadow: 0 8px 22px rgba(220, 38, 38, 0.45); border: 2px solid rgba(255,255,255,0.2);">Activar Beneficios PREMIUM</a>
      </div>
      <p style="color: #6B7280; font-size: 15px; text-align: center; margin: 30px 0 0 0;">Disfruta la experiencia VIP+ más completa</p>
    </div>
    <div style="background: linear-gradient(135deg, #FEE2E2 0%, #FED7AA 100%); padding: 25px; text-align: center; border-top: 2px solid #FCA5A5;">
      <p style="color: #991B1B; font-size: 14px; margin: 0 0 5px 0; font-weight: bold;">InstanSex VIP+ PREMIUM</p>
      <p style="color: #B91C1C; font-size: 11px; margin: 0;">© 2024 InstanSex</p>
    </div>
  </div>
</body>
</html>',
  'Hola {{username}}, ¡Tu membresía VIP+ PREMIUM ha sido activada! Beneficios: 45 publicaciones diarias, badge VIP+ exclusivo, efectos especiales, máxima prioridad, destacado permanente, soporte instantáneo y funciones exclusivas. Visita: {{site_url}}',
  '["username", "email", "site_url", "site_name"]'::jsonb,
  true
)
ON CONFLICT (template_type) DO UPDATE SET
  subject = EXCLUDED.subject,
  html_content = EXCLUDED.html_content,
  text_content = EXCLUDED.text_content,
  variables = EXCLUDED.variables,
  updated_at = now();

-- Plantilla Coins Aprobadas
INSERT INTO email_templates (template_type, subject, html_content, text_content, variables, is_active)
VALUES (
  'coins_approved',
  '💰 ¡Tus Coins han sido agregadas! - InstanSex',
  '<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, sans-serif; background-color: #1F2937;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
    <div style="background: linear-gradient(135deg, #10B981 0%, #059669 100%); padding: 50px 30px; text-align: center;">
      <div style="background-color: rgba(255,255,255,0.25); width: 100px; height: 100px; border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; box-shadow: 0 10px 30px rgba(16, 185, 129, 0.45);">
        <div style="color: white; font-size: 50px;">💰</div>
      </div>
      <h1 style="color: white; margin: 0; font-size: 32px; font-weight: bold; text-shadow: 0 2px 8px rgba(0,0,0,0.2);">¡Coins Agregadas!</h1>
      <p style="color: rgba(255,255,255,0.95); margin: 10px 0 0 0; font-size: 18px;">Tu saldo ha sido actualizado</p>
    </div>
    <div style="padding: 40px 30px;">
      <h2 style="color: #111827; margin: 0 0 20px 0; font-size: 26px;">¡Excelente {{username}}!</h2>
      <p style="color: #4B5563; font-size: 16px; line-height: 1.8; margin: 0 0 30px 0;">Tu pago ha sido aprobado y hemos agregado <strong style="color: #10B981;">{{coins_amount}} Coins</strong> a tu cuenta.</p>
      <div style="background: linear-gradient(135deg, #D1FAE5 0%, #A7F3D0 100%); border-radius: 16px; padding: 30px; margin: 30px 0; text-align: center; border: 2px solid #6EE7B7;">
        <div style="color: #065F46; font-size: 18px; margin-bottom: 10px; font-weight: 600;">Coins Agregadas</div>
        <div style="color: #047857; font-size: 48px; font-weight: bold; margin: 10px 0;">+{{coins_amount}} 💎</div>
        <div style="color: #059669; font-size: 14px; margin-top: 10px;">Monto: {{amount}}</div>
      </div>
      <div style="background-color: #F9FAFB; border-radius: 12px; padding: 25px; margin: 30px 0;">
        <h3 style="color: #111827; margin: 0 0 18px 0; font-size: 19px; text-align: center;">¿Qué hacer con tus Coins?</h3>
        <div style="color: #4B5563; font-size: 15px; line-height: 2;">
          <div style="margin: 10px 0;">📝 <strong>Publicar anuncios extra</strong></div>
          <div style="margin: 10px 0;">⭐ <strong>Destacar publicaciones</strong></div>
          <div style="margin: 10px 0;">🚀 <strong>Impulsar visibilidad</strong></div>
          <div style="margin: 10px 0;">🎯 <strong>Funciones premium</strong></div>
        </div>
      </div>
      <div style="text-align: center; margin: 40px 0;">
        <a href="{{site_url}}" style="display: inline-block; background: linear-gradient(135deg, #10B981 0%, #059669 100%); color: white; padding: 18px 50px; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 18px; box-shadow: 0 6px 18px rgba(16, 185, 129, 0.4);">Usar Mis Coins</a>
      </div>
      <p style="color: #6B7280; font-size: 14px; text-align: center; margin: 30px 0 0 0;">Aprovecha tus Coins al máximo</p>
    </div>
    <div style="background-color: #F9FAFB; padding: 25px; text-align: center;">
      <p style="color: #6B7280; font-size: 13px; margin: 0 0 5px 0;"><strong>InstanSex</strong></p>
      <p style="color: #9CA3AF; font-size: 11px; margin: 0;">© 2024 InstanSex</p>
    </div>
  </div>
</body>
</html>',
  'Hola {{username}}, ¡Tu pago ha sido aprobado! Hemos agregado {{coins_amount}} Coins a tu cuenta. Monto: {{amount}}. Úsalas para publicar anuncios extra, destacar publicaciones e impulsar visibilidad. Visita: {{site_url}}',
  '["username", "email", "coins_amount", "amount", "site_url", "site_name"]'::jsonb,
  true
)
ON CONFLICT (template_type) DO UPDATE SET
  subject = EXCLUDED.subject,
  html_content = EXCLUDED.html_content,
  text_content = EXCLUDED.text_content,
  variables = EXCLUDED.variables,
  updated_at = now();