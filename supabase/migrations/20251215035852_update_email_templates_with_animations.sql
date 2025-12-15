/*
  # Actualizar Plantillas de Email con Animaciones y Diseños Mejorados
  
  1. Plantillas Actualizadas
    - Todas las plantillas con animaciones CSS
    - Diseños más modernos y atractivos
    - Efectos de hover y transiciones
    - Elementos interactivos mejorados
  
  2. Características
    - Animaciones de entrada suaves
    - Efectos de pulso y brillo
    - Gradientes animados
    - Compatible con clientes de email modernos
*/

-- Plantilla de Reseteo de Contraseña con Animaciones
UPDATE email_templates
SET html_content = '<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    @keyframes slideDown {
      from {
        opacity: 0;
        transform: translateY(-20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    @keyframes pulse {
      0%, 100% {
        transform: scale(1);
      }
      50% {
        transform: scale(1.05);
      }
    }
    @keyframes shimmer {
      0% {
        background-position: -1000px 0;
      }
      100% {
        background-position: 1000px 0;
      }
    }
    .animated-header {
      animation: slideDown 0.8s ease-out;
    }
    .animated-icon {
      animation: pulse 2s infinite;
    }
    .shimmer-button {
      background: linear-gradient(90deg, #3B82F6 0%, #60A5FA 50%, #3B82F6 100%);
      background-size: 200% auto;
      animation: shimmer 3s linear infinite;
    }
  </style>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, ''Helvetica Neue'', Arial, sans-serif; background-color: #f3f4f6;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; box-shadow: 0 10px 50px rgba(0,0,0,0.1);">
    <div class="animated-header" style="background: linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%); padding: 50px 30px; text-align: center;">
      <div class="animated-icon" style="background-color: rgba(255,255,255,0.25); width: 90px; height: 90px; border-radius: 50%; margin: 0 auto 25px; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 8px 30px rgba(0,0,0,0.2);">
        <div style="color: white; font-size: 48px;">🔐</div>
      </div>
      <h1 style="color: white; margin: 0; font-size: 32px; font-weight: bold; text-shadow: 0 2px 10px rgba(0,0,0,0.2);">Restablecer Contraseña</h1>
      <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">Solicitud de cambio de contraseña</p>
    </div>
    <div style="padding: 45px 35px;">
      <h2 style="color: #111827; margin: 0 0 25px 0; font-size: 26px;">Hola {{username}},</h2>
      <p style="color: #4B5563; font-size: 17px; line-height: 1.8; margin: 0 0 25px 0;">Recibimos una solicitud para restablecer la contraseña de tu cuenta en <strong>InstanSex</strong>.</p>
      <div style="background: linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%); border-left: 4px solid #3B82F6; padding: 20px; border-radius: 10px; margin: 25px 0;">
        <p style="color: #1E3A8A; margin: 0; font-size: 14px; line-height: 1.7;">
          <strong>⏰ Tiempo de expiración:</strong> 1 hora<br>
          <strong>📅 Fecha:</strong> {{date}}<br>
          <strong>📧 Email:</strong> {{email}}
        </p>
      </div>
      <div style="text-align: center; margin: 35px 0;">
        <a href="{{reset_link}}" class="shimmer-button" style="display: inline-block; background: linear-gradient(90deg, #3B82F6 0%, #60A5FA 50%, #3B82F6 100%); background-size: 200% auto; color: white; padding: 18px 50px; text-decoration: none; border-radius: 14px; font-weight: bold; font-size: 18px; box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4); transition: transform 0.3s ease;">
          🔑 Restablecer Mi Contraseña
        </a>
      </div>
      <div style="background-color: #FEF3C7; border: 2px solid #FCD34D; border-radius: 10px; padding: 18px; margin: 30px 0;">
        <p style="color: #92400E; margin: 0; font-size: 14px; line-height: 1.6;">
          <strong>⚠️ Nota de Seguridad:</strong> Si no solicitaste este cambio, ignora este correo. Tu contraseña permanecerá sin cambios.
        </p>
      </div>
      <p style="color: #9CA3AF; font-size: 13px; text-align: center; margin: 25px 0 0 0;">Este enlace expirará en 1 hora por seguridad</p>
    </div>
    <div style="background: linear-gradient(135deg, #F9FAFB 0%, #F3F4F6 100%); padding: 25px; text-align: center; border-top: 1px solid #E5E7EB;">
      <p style="color: #6B7280; font-size: 13px; margin: 0 0 8px 0; font-weight: 600;">InstanSex</p>
      <p style="color: #9CA3AF; font-size: 11px; margin: 0;">© 2024 InstanSex. Todos los derechos reservados.</p>
    </div>
  </div>
</body>
</html>',
  subject = '🔐 Restablecer tu contraseña - InstanSex',
  updated_at = now()
WHERE template_type = 'password_reset';

-- Plantilla de Confirmación de Email con Animaciones
UPDATE email_templates
SET html_content = '<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: scale(0.95);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }
    @keyframes bounce {
      0%, 100% {
        transform: translateY(0);
      }
      50% {
        transform: translateY(-10px);
      }
    }
    @keyframes glow {
      0%, 100% {
        box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);
      }
      50% {
        box-shadow: 0 8px 30px rgba(16, 185, 129, 0.6);
      }
    }
    .fade-in {
      animation: fadeIn 1s ease-out;
    }
    .bounce-icon {
      animation: bounce 2s infinite;
    }
    .glow-button {
      animation: glow 2s infinite;
    }
  </style>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, ''Helvetica Neue'', Arial, sans-serif; background-color: #f3f4f6;">
  <div class="fade-in" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; box-shadow: 0 10px 50px rgba(0,0,0,0.1);">
    <div style="background: linear-gradient(135deg, #10B981 0%, #059669 100%); padding: 50px 30px; text-align: center; position: relative; overflow: hidden;">
      <div style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: url(''data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 1200 120\"><path fill=\"rgba(255,255,255,0.1)\" d=\"M0,64L48,69.3C96,75,192,85,288,80C384,75,480,53,576,48C672,43,768,53,864,58.7C960,64,1056,64,1152,58.7L1200,53L1200,0L1152,0C1056,0,960,0,864,0C768,0,672,0,576,0C480,0,384,0,288,0C192,0,96,0,48,0L0,0Z\"></path></svg>'') no-repeat bottom; background-size: cover; opacity: 0.5;"></div>
      <div class="bounce-icon" style="background-color: rgba(255,255,255,0.3); width: 100px; height: 100px; border-radius: 50%; margin: 0 auto 25px; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 8px 30px rgba(0,0,0,0.2); position: relative; z-index: 1;">
        <div style="color: white; font-size: 50px;">✉️</div>
      </div>
      <h1 style="color: white; margin: 0; font-size: 34px; font-weight: bold; text-shadow: 0 2px 10px rgba(0,0,0,0.2); position: relative; z-index: 1;">¡Bienvenido a InstanSex!</h1>
      <p style="color: rgba(255,255,255,0.95); margin: 12px 0 0 0; font-size: 17px; position: relative; z-index: 1;">Solo un paso más para comenzar</p>
    </div>
    <div style="padding: 45px 35px;">
      <h2 style="color: #111827; margin: 0 0 25px 0; font-size: 26px;">Hola {{username}},</h2>
      <p style="color: #4B5563; font-size: 17px; line-height: 1.8; margin: 0 0 25px 0;">¡Gracias por unirte a nuestra comunidad! Para completar tu registro y comenzar a disfrutar de todos los beneficios, necesitamos que confirmes tu dirección de correo electrónico.</p>
      <div style="background: linear-gradient(135deg, #D1FAE5 0%, #A7F3D0 100%); border-radius: 12px; padding: 25px; margin: 30px 0; border: 2px solid #6EE7B7;">
        <h3 style="color: #065F46; margin: 0 0 15px 0; font-size: 18px; text-align: center;">🎉 Beneficios de Confirmar</h3>
        <div style="color: #047857; font-size: 15px; line-height: 2;">
          <div style="margin: 8px 0;">✅ Acceso completo a la plataforma</div>
          <div style="margin: 8px 0;">🔐 Recuperación de contraseña</div>
          <div style="margin: 8px 0;">📬 Notificaciones importantes</div>
          <div style="margin: 8px 0;">🎁 Ofertas exclusivas</div>
        </div>
      </div>
      <div style="text-align: center; margin: 40px 0;">
        <a href="{{confirmation_link}}" class="glow-button" style="display: inline-block; background: linear-gradient(135deg, #10B981 0%, #059669 100%); color: white; padding: 20px 55px; text-decoration: none; border-radius: 14px; font-weight: bold; font-size: 18px; box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4); transition: all 0.3s ease;">
          ✓ Confirmar Mi Email
        </a>
      </div>
      <p style="color: #6B7280; font-size: 14px; text-align: center; margin: 25px 0;">Este enlace expirará en <strong>24 horas</strong></p>
      <div style="background-color: #F3F4F6; border-radius: 10px; padding: 18px; margin: 25px 0; text-align: center;">
        <p style="color: #6B7280; margin: 0; font-size: 13px;">¿No solicitaste esta cuenta? Simplemente ignora este email.</p>
      </div>
    </div>
    <div style="background: linear-gradient(135deg, #F9FAFB 0%, #F3F4F6 100%); padding: 25px; text-align: center; border-top: 1px solid #E5E7EB;">
      <p style="color: #6B7280; font-size: 13px; margin: 0 0 8px 0; font-weight: 600;">InstanSex</p>
      <p style="color: #9CA3AF; font-size: 11px; margin: 0;">© 2024 InstanSex. Todos los derechos reservados.</p>
    </div>
  </div>
</body>
</html>',
  subject = '✉️ Confirma tu email - InstanSex',
  updated_at = now()
WHERE template_type = 'email_confirmation';

-- Plantilla de Pago Pendiente con Animaciones
UPDATE email_templates
SET html_content = '<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    @keyframes spin {
      from {
        transform: rotate(0deg);
      }
      to {
        transform: rotate(360deg);
      }
    }
    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateX(-30px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }
    .spin-slow {
      animation: spin 3s linear infinite;
    }
    .slide-in {
      animation: slideIn 0.6s ease-out;
    }
  </style>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, sans-serif; background-color: #1F2937;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; box-shadow: 0 15px 60px rgba(0,0,0,0.3);">
    <div style="background: linear-gradient(135deg, #F59E0B 0%, #EA580C 100%); padding: 50px 30px; text-align: center; position: relative; overflow: hidden;">
      <div style="position: absolute; top: -50px; right: -50px; width: 200px; height: 200px; background: rgba(255,255,255,0.1); border-radius: 50%;"></div>
      <div style="background: linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.1) 100%); width: 100px; height: 100px; border-radius: 50%; margin: 0 auto 25px; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 8px 30px rgba(0,0,0,0.25); border: 3px solid rgba(255,255,255,0.3); position: relative; z-index: 1;">
        <div class="spin-slow" style="color: white; font-size: 50px;">⏳</div>
      </div>
      <h1 style="color: white; margin: 0; font-size: 32px; font-weight: bold; text-shadow: 0 2px 15px rgba(0,0,0,0.3); position: relative; z-index: 1;">Pago Recibido</h1>
      <p style="color: rgba(255,255,255,0.95); margin: 12px 0 0 0; font-size: 18px; font-weight: 500; position: relative; z-index: 1;">Estamos procesando tu solicitud</p>
    </div>
    <div class="slide-in" style="padding: 45px 35px;">
      <h2 style="color: #111827; margin: 0 0 25px 0; font-size: 28px;">¡Hola {{username}}!</h2>
      <p style="color: #4B5563; font-size: 17px; line-height: 1.8; margin: 0 0 30px 0;">Hemos recibido tu pago para <strong style="color: #EA580C;">{{product_name}}</strong> por <strong style="color: #EA580C; font-size: 19px;">{{amount}}</strong>.</p>
      <div style="background: linear-gradient(135deg, #FEF3C7 0%, #FED7AA 100%); border-left: 5px solid #F59E0B; padding: 25px; border-radius: 12px; margin: 30px 0; box-shadow: 0 4px 15px rgba(245, 158, 11, 0.2);">
        <h3 style="color: #92400E; margin: 0 0 18px 0; font-size: 19px; font-weight: bold;">📋 Estado del Pago</h3>
        <div style="color: #92400E; font-size: 16px; line-height: 2;">
          <div style="margin: 10px 0;"><strong>Estado:</strong> <span style="background: #FCD34D; padding: 4px 12px; border-radius: 20px; font-weight: 600;">Verificando</span></div>
          <div style="margin: 10px 0;"><strong>Tiempo estimado:</strong> 4-8 horas</div>
          <div style="margin: 10px 0;"><strong>Notificación:</strong> Te avisaremos por email</div>
        </div>
      </div>
      <div style="background-color: #F9FAFB; border-radius: 12px; padding: 25px; margin: 30px 0;">
        <h3 style="color: #111827; margin: 0 0 18px 0; font-size: 18px; text-align: center;">⚡ Próximos Pasos</h3>
        <div style="color: #4B5563; font-size: 15px; line-height: 2; text-align: left;">
          <div style="margin: 10px 0;">1️⃣ Nuestro equipo revisará tu pago</div>
          <div style="margin: 10px 0;">2️⃣ Verificaremos la transacción</div>
          <div style="margin: 10px 0;">3️⃣ Activaremos tus beneficios</div>
          <div style="margin: 10px 0;">4️⃣ Recibirás un email de confirmación</div>
        </div>
      </div>
      <div style="text-align: center; margin: 40px 0;">
        <a href="{{site_url}}" style="display: inline-block; background: linear-gradient(135deg, #F59E0B 0%, #EA580C 100%); color: white; padding: 18px 50px; text-decoration: none; border-radius: 14px; font-weight: bold; font-size: 18px; box-shadow: 0 6px 20px rgba(245, 158, 11, 0.4);">
          👀 Ver Mi Cuenta
        </a>
      </div>
      <p style="color: #9CA3AF; font-size: 14px; text-align: center; margin: 30px 0 0 0; font-style: italic;">Gracias por tu confianza en InstanSex</p>
    </div>
    <div style="background: linear-gradient(135deg, #FEF3C7 0%, #FED7AA 100%); padding: 28px; text-align: center; border-top: 2px solid #FCD34D;">
      <p style="color: #92400E; font-size: 14px; margin: 0 0 8px 0; font-weight: bold;">InstanSex</p>
      <p style="color: #B45309; font-size: 11px; margin: 0;">© 2024 InstanSex. Todos los derechos reservados.</p>
    </div>
  </div>
</body>
</html>',
  subject = '⏳ Tu pago está siendo procesado - InstanSex',
  updated_at = now()
WHERE template_type = 'payment_pending';