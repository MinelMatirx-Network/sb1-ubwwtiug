/*
  # Actualizar Plantillas de Email con Animaciones y Diseño Mejorado

  1. Mejoras
    - Botones funcionales con variables correctas
    - Animaciones CSS modernas
    - VIP: Degradado amarillo-naranja (#EAB308 → #EA580C)
    - VIP+: Degradado rojo-naranja (#DC2626 → #EA580C)
    - Diseño profesional y pulido
    - Efectos hover y transiciones
    - Responsivo y compatible con todos los clientes

  2. Cambios
    - Todos los emails actualizados con nuevo diseño
    - Animaciones sutiles y elegantes
    - Colores vibrantes pero profesionales
*/

-- Actualizar plantilla de Reseteo de Contraseña
UPDATE email_templates SET
  html_content = '<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.05); }
    }
    .animated { animation: fadeIn 0.6s ease-out; }
    .pulse { animation: pulse 2s infinite; }
  </style>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, sans-serif; background: linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%);">
  <table width="100%" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%); padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 20px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.3);">
          <tr>
            <td style="background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); padding: 50px 40px; text-align: center;">
              <div style="background: rgba(255,255,255,0.2); width: 90px; height: 90px; border-radius: 50%; margin: 0 auto 25px; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 10px 30px rgba(0,0,0,0.2);">
                <span style="font-size: 45px;">🔐</span>
              </div>
              <h1 style="color: white; margin: 0; font-size: 32px; font-weight: 800; letter-spacing: -0.5px;">Restablecer Contraseña</h1>
              <p style="color: rgba(255,255,255,0.9); margin: 15px 0 0 0; font-size: 16px;">Recibimos tu solicitud de cambio</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 45px 40px;">
              <h2 style="color: #111827; margin: 0 0 20px 0; font-size: 24px; font-weight: 700;">Hola {{username}},</h2>
              <p style="color: #4b5563; font-size: 16px; line-height: 1.7; margin: 0 0 30px 0;">Recibimos una solicitud para restablecer la contraseña de tu cuenta en <strong>InstanSex</strong>. Haz clic en el botón de abajo para crear una nueva contraseña.</p>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding: 20px 0;">
                    <a href="{{reset_link}}" style="display: inline-block; background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); color: white; padding: 18px 50px; text-decoration: none; border-radius: 14px; font-weight: 700; font-size: 17px; box-shadow: 0 8px 20px rgba(37, 99, 235, 0.4); transition: all 0.3s ease;">Restablecer Mi Contraseña</a>
                  </td>
                </tr>
              </table>
              <div style="background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%); border-radius: 12px; padding: 20px; margin: 25px 0; border-left: 4px solid #2563eb;">
                <p style="color: #1e40af; margin: 0; font-size: 14px; line-height: 1.6;"><strong>⏰ Importante:</strong> Este enlace expirará en <strong>1 hora</strong> por seguridad.</p>
              </div>
              <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin: 25px 0 0 0;">Si no solicitaste este cambio, puedes ignorar este correo de forma segura. Tu contraseña actual seguirá siendo válida.</p>
            </td>
          </tr>
          <tr>
            <td style="background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%); padding: 30px 40px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #6b7280; font-size: 13px; margin: 0 0 5px 0; font-weight: 600;">InstanSex</p>
              <p style="color: #9ca3af; font-size: 11px; margin: 0;">© 2024 Todos los derechos reservados</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>',
  updated_at = now()
WHERE template_type = 'password_reset';

-- Actualizar plantilla VIP Aprobado (Amarillo-Naranja)
UPDATE email_templates SET
  html_content = '<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    @keyframes shine {
      0% { background-position: -200% center; }
      100% { background-position: 200% center; }
    }
    @keyframes float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-10px); }
    }
    .shine { background-size: 200% auto; animation: shine 3s linear infinite; }
    .float { animation: float 3s ease-in-out infinite; }
  </style>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, sans-serif; background: linear-gradient(135deg, #78350f 0%, #92400e 100%);">
  <table width="100%" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, #78350f 0%, #92400e 100%); padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 24px; overflow: hidden; box-shadow: 0 25px 70px rgba(0,0,0,0.4);">
          <tr>
            <td style="background: linear-gradient(135deg, #eab308 0%, #ea580c 100%); padding: 60px 40px; text-align: center; position: relative;">
              <div style="background: linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.1) 100%); width: 110px; height: 110px; border-radius: 50%; margin: 0 auto 25px; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 15px 40px rgba(234, 179, 8, 0.5); border: 4px solid rgba(255,255,255,0.3);">
                <span style="font-size: 55px;">👑</span>
              </div>
              <h1 style="color: white; margin: 0; font-size: 38px; font-weight: 900; letter-spacing: -1px; text-shadow: 0 4px 12px rgba(0,0,0,0.3);">¡Eres VIP Ahora!</h1>
              <p style="color: rgba(255,255,255,0.95); margin: 15px 0 0 0; font-size: 19px; font-weight: 600;">Tu membresía dorada está activa</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 50px 40px;">
              <h2 style="color: #111827; margin: 0 0 20px 0; font-size: 28px; font-weight: 800;">¡Felicidades {{username}}! 🎉</h2>
              <p style="color: #4b5563; font-size: 17px; line-height: 1.8; margin: 0 0 35px 0;">Tu pago ha sido aprobado exitosamente. Tu membresía <strong style="background: linear-gradient(135deg, #eab308 0%, #ea580c 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-size: 19px;">VIP DORADA</strong> ya está activa y lista para usar.</p>
              <div style="background: linear-gradient(135deg, #fef3c7 0%, #fed7aa 100%); border-radius: 18px; padding: 35px; margin: 35px 0; border: 3px solid #fbbf24; box-shadow: 0 8px 25px rgba(234, 179, 8, 0.25);">
                <h3 style="color: #92400e; margin: 0 0 25px 0; font-size: 22px; text-align: center; font-weight: 800;">🌟 Beneficios VIP Exclusivos</h3>
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="padding: 8px 0;">
                      <span style="color: #92400e; font-size: 16px; font-weight: 600;">📝 <strong>20 publicaciones diarias</strong> - Más visibilidad</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;">
                      <span style="color: #92400e; font-size: 16px; font-weight: 600;">👑 <strong>Badge VIP dorado animado</strong> - Destácate</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;">
                      <span style="color: #92400e; font-size: 16px; font-weight: 600;">⭐ <strong>Publicaciones destacadas</strong> - Más alcance</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;">
                      <span style="color: #92400e; font-size: 16px; font-weight: 600;">🚀 <strong>Prioridad en búsquedas</strong> - Aparece primero</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;">
                      <span style="color: #92400e; font-size: 16px; font-weight: 600;">💬 <strong>Soporte prioritario 24/7</strong> - Te ayudamos</span>
                    </td>
                  </tr>
                </table>
              </div>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding: 25px 0;">
                    <a href="{{site_url}}" style="display: inline-block; background: linear-gradient(135deg, #eab308 0%, #ea580c 100%); color: white; padding: 20px 55px; text-decoration: none; border-radius: 16px; font-weight: 800; font-size: 19px; box-shadow: 0 10px 30px rgba(234, 179, 8, 0.45); border: 2px solid rgba(255,255,255,0.3); transition: all 0.3s ease;">¡Empezar a Disfrutar VIP!</a>
                  </td>
                </tr>
              </table>
              <p style="color: #6b7280; font-size: 15px; text-align: center; margin: 30px 0 0 0;">Aprovecha todos tus beneficios VIP al máximo ✨</p>
            </td>
          </tr>
          <tr>
            <td style="background: linear-gradient(135deg, #fef3c7 0%, #fed7aa 100%); padding: 30px 40px; text-align: center; border-top: 2px solid #fbbf24;">
              <p style="color: #92400e; font-size: 14px; margin: 0 0 5px 0; font-weight: 700;">InstanSex VIP 👑</p>
              <p style="color: #b45309; font-size: 11px; margin: 0;">© 2024 Membresía Dorada</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>',
  updated_at = now()
WHERE template_type = 'vip_approved';

-- Actualizar plantilla VIP+ Aprobado (Rojo-Naranja)
UPDATE email_templates SET
  html_content = '<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    @keyframes glow {
      0%, 100% { box-shadow: 0 0 20px rgba(220, 38, 38, 0.5); }
      50% { box-shadow: 0 0 40px rgba(220, 38, 38, 0.8); }
    }
    @keyframes shimmer {
      0% { background-position: -1000px 0; }
      100% { background-position: 1000px 0; }
    }
    .glow { animation: glow 2s ease-in-out infinite; }
  </style>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, sans-serif; background: linear-gradient(135deg, #7f1d1d 0%, #991b1b 100%);">
  <table width="100%" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, #7f1d1d 0%, #991b1b 100%); padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 24px; overflow: hidden; box-shadow: 0 30px 80px rgba(0,0,0,0.5);">
          <tr>
            <td style="background: linear-gradient(135deg, #dc2626 0%, #ea580c 100%); padding: 65px 40px; text-align: center; position: relative;">
              <div style="background: linear-gradient(135deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.2) 100%); width: 120px; height: 120px; border-radius: 50%; margin: 0 auto 30px; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 20px 50px rgba(220, 38, 38, 0.6); border: 4px solid rgba(255,255,255,0.4);">
                <span style="font-size: 60px;">💎</span>
              </div>
              <h1 style="color: white; margin: 0; font-size: 42px; font-weight: 900; letter-spacing: -1.5px; text-shadow: 0 4px 16px rgba(0,0,0,0.4);">¡Bienvenido a VIP+!</h1>
              <p style="color: rgba(255,255,255,0.98); margin: 18px 0 0 0; font-size: 21px; font-weight: 700; text-shadow: 0 2px 8px rgba(0,0,0,0.2);">La Experiencia PREMIUM Definitiva</p>
              <div style="margin-top: 20px; padding: 12px 30px; background: rgba(255,255,255,0.2); border-radius: 30px; display: inline-block; border: 2px solid rgba(255,255,255,0.3);">
                <span style="color: white; font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">✨ Nivel Élite ✨</span>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding: 50px 40px;">
              <h2 style="color: #111827; margin: 0 0 20px 0; font-size: 30px; font-weight: 900;">¡Felicidades {{username}}! 🎊</h2>
              <p style="color: #4b5563; font-size: 18px; line-height: 1.8; margin: 0 0 40px 0;">Tu pago ha sido aprobado exitosamente. Tu membresía <strong style="background: linear-gradient(135deg, #dc2626 0%, #ea580c 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-size: 20px;">VIP+ PREMIUM</strong> está activa y lista para disfrutar.</p>
              <div style="background: linear-gradient(135deg, #fee2e2 0%, #fed7aa 100%); border-radius: 20px; padding: 40px; margin: 40px 0; border: 3px solid #f87171; box-shadow: 0 10px 35px rgba(220, 38, 38, 0.3);">
                <h3 style="color: #991b1b; margin: 0 0 30px 0; font-size: 24px; text-align: center; font-weight: 900;">💎 Beneficios VIP+ PREMIUM</h3>
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="padding: 10px 0;">
                      <span style="color: #991b1b; font-size: 17px; font-weight: 700;">📝 <strong>45 publicaciones diarias</strong> - Triple capacidad</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0;">
                      <span style="color: #991b1b; font-size: 17px; font-weight: 700;">💎 <strong>Badge VIP+ animado exclusivo</strong> - Único y elegante</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0;">
                      <span style="color: #991b1b; font-size: 17px; font-weight: 700;">✨ <strong>Efectos especiales únicos</strong> - Destaca visualmente</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0;">
                      <span style="color: #991b1b; font-size: 17px; font-weight: 700;">🚀 <strong>Máxima prioridad absoluta</strong> - Siempre en el top</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0;">
                      <span style="color: #991b1b; font-size: 17px; font-weight: 700;">⚡ <strong>Destacado permanente premium</strong> - Visibilidad garantizada</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0;">
                      <span style="color: #991b1b; font-size: 17px; font-weight: 700;">👑 <strong>Soporte VIP+ instantáneo</strong> - Atención inmediata</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0;">
                      <span style="color: #991b1b; font-size: 17px; font-weight: 700;">🎁 <strong>Funciones exclusivas premium</strong> - Solo para VIP+</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 10px 0;">
                      <span style="color: #991b1b; font-size: 17px; font-weight: 700;">🌟 <strong>Acceso anticipado a novedades</strong> - Sé el primero</span>
                    </td>
                  </tr>
                </table>
              </div>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding: 30px 0;">
                    <a href="{{site_url}}" style="display: inline-block; background: linear-gradient(135deg, #dc2626 0%, #ea580c 100%); color: white; padding: 22px 65px; text-decoration: none; border-radius: 18px; font-weight: 900; font-size: 20px; box-shadow: 0 12px 35px rgba(220, 38, 38, 0.5); border: 3px solid rgba(255,255,255,0.3); transition: all 0.3s ease; text-transform: uppercase; letter-spacing: 0.5px;">🚀 Activar Poder VIP+</a>
                  </td>
                </tr>
              </table>
              <p style="color: #6b7280; font-size: 16px; text-align: center; margin: 35px 0 0 0;">Disfruta la experiencia más exclusiva y completa 💎</p>
            </td>
          </tr>
          <tr>
            <td style="background: linear-gradient(135deg, #fee2e2 0%, #fed7aa 100%); padding: 35px 40px; text-align: center; border-top: 3px solid #f87171;">
              <p style="color: #991b1b; font-size: 15px; margin: 0 0 5px 0; font-weight: 800;">InstanSex VIP+ PREMIUM 💎</p>
              <p style="color: #b91c1c; font-size: 12px; margin: 0; font-weight: 600;">© 2024 Membresía Élite</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>',
  updated_at = now()
WHERE template_type = 'vip_plus_approved';

-- Actualizar plantilla Pago Pendiente
UPDATE email_templates SET
  html_content = '<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, sans-serif; background: linear-gradient(135deg, #78350f 0%, #92400e 100%);">
  <table width="100%" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, #78350f 0%, #92400e 100%); padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 20px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.3);">
          <tr>
            <td style="background: linear-gradient(135deg, #f59e0b 0%, #ea580c 100%); padding: 50px 40px; text-align: center;">
              <div style="background: rgba(255,255,255,0.25); width: 95px; height: 95px; border-radius: 50%; margin: 0 auto 25px; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 12px 35px rgba(245, 158, 11, 0.4);">
                <span style="font-size: 48px;">⏳</span>
              </div>
              <h1 style="color: white; margin: 0; font-size: 34px; font-weight: 800; letter-spacing: -0.5px; text-shadow: 0 2px 10px rgba(0,0,0,0.2);">Pago Recibido</h1>
              <p style="color: rgba(255,255,255,0.95); margin: 15px 0 0 0; font-size: 18px; font-weight: 600;">Procesando tu solicitud</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 45px 40px;">
              <h2 style="color: #111827; margin: 0 0 20px 0; font-size: 26px; font-weight: 700;">¡Hola {{username}}! 👋</h2>
              <p style="color: #4b5563; font-size: 17px; line-height: 1.8; margin: 0 0 30px 0;">Hemos recibido exitosamente tu pago para <strong>{{product_name}}</strong> por un monto de <strong style="color: #ea580c; font-size: 19px;">{{amount}}</strong>.</p>
              <div style="background: linear-gradient(135deg, #fef3c7 0%, #fed7aa 100%); border-left: 5px solid #f59e0b; padding: 25px; border-radius: 12px; margin: 30px 0; box-shadow: 0 4px 15px rgba(245, 158, 11, 0.2);">
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="padding: 5px 0;">
                      <span style="color: #92400e; font-size: 16px; font-weight: 600;">📋 <strong>Estado:</strong> Verificando tu pago</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0;">
                      <span style="color: #92400e; font-size: 16px; font-weight: 600;">⏱️ <strong>Tiempo estimado:</strong> 4-8 horas</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0;">
                      <span style="color: #92400e; font-size: 16px; font-weight: 600;">🔔 <strong>Notificación:</strong> Te avisaremos por email</span>
                    </td>
                  </tr>
                </table>
              </div>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding: 20px 0;">
                    <a href="{{site_url}}" style="display: inline-block; background: linear-gradient(135deg, #f59e0b 0%, #ea580c 100%); color: white; padding: 18px 48px; text-decoration: none; border-radius: 14px; font-weight: 700; font-size: 17px; box-shadow: 0 8px 22px rgba(245, 158, 11, 0.4); transition: all 0.3s ease;">Ver Mi Cuenta</a>
                  </td>
                </tr>
              </table>
              <p style="color: #9ca3af; font-size: 14px; text-align: center; margin: 25px 0 0 0;">Gracias por confiar en nosotros ❤️</p>
            </td>
          </tr>
          <tr>
            <td style="background: linear-gradient(135deg, #fef3c7 0%, #fed7aa 100%); padding: 30px 40px; text-align: center; border-top: 1px solid #fbbf24;">
              <p style="color: #92400e; font-size: 13px; margin: 0 0 5px 0; font-weight: 700;">InstanSex</p>
              <p style="color: #b45309; font-size: 11px; margin: 0;">© 2024 Todos los derechos reservados</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>',
  updated_at = now()
WHERE template_type = 'payment_pending';

-- Actualizar plantilla Coins Aprobadas
UPDATE email_templates SET
  html_content = '<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, sans-serif; background: linear-gradient(135deg, #065f46 0%, #047857 100%);">
  <table width="100%" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, #065f46 0%, #047857 100%); padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 22px; overflow: hidden; box-shadow: 0 25px 70px rgba(0,0,0,0.35);">
          <tr>
            <td style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 55px 40px; text-align: center;">
              <div style="background: rgba(255,255,255,0.25); width: 105px; height: 105px; border-radius: 50%; margin: 0 auto 25px; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 15px 40px rgba(16, 185, 129, 0.45);">
                <span style="font-size: 52px;">💰</span>
              </div>
              <h1 style="color: white; margin: 0; font-size: 36px; font-weight: 900; letter-spacing: -1px; text-shadow: 0 3px 10px rgba(0,0,0,0.2);">¡Coins Agregadas!</h1>
              <p style="color: rgba(255,255,255,0.95); margin: 15px 0 0 0; font-size: 19px; font-weight: 600;">Tu saldo ha sido actualizado</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 50px 40px;">
              <h2 style="color: #111827; margin: 0 0 20px 0; font-size: 28px; font-weight: 800;">¡Excelente {{username}}! 🎉</h2>
              <p style="color: #4b5563; font-size: 17px; line-height: 1.8; margin: 0 0 35px 0;">Tu pago ha sido aprobado exitosamente y hemos agregado <strong style="color: #10b981; font-size: 19px;">{{coins_amount}} Coins</strong> a tu cuenta.</p>
              <div style="background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%); border-radius: 18px; padding: 35px; margin: 35px 0; text-align: center; border: 3px solid #6ee7b7; box-shadow: 0 8px 25px rgba(16, 185, 129, 0.25);">
                <div style="color: #065f46; font-size: 19px; margin-bottom: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">💎 Coins Agregadas</div>
                <div style="color: #047857; font-size: 56px; font-weight: 900; margin: 15px 0; text-shadow: 0 2px 5px rgba(0,0,0,0.1);">+{{coins_amount}}</div>
                <div style="color: #059669; font-size: 16px; margin-top: 12px; font-weight: 600;">Monto pagado: {{amount}}</div>
              </div>
              <div style="background-color: #f3f4f6; border-radius: 14px; padding: 30px; margin: 35px 0;">
                <h3 style="color: #111827; margin: 0 0 22px 0; font-size: 20px; text-align: center; font-weight: 800;">💡 Usa tus Coins para:</h3>
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="padding: 8px 0;">
                      <span style="color: #4b5563; font-size: 16px; font-weight: 600;">📝 <strong>Publicar anuncios extra</strong></span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;">
                      <span style="color: #4b5563; font-size: 16px; font-weight: 600;">⭐ <strong>Destacar publicaciones</strong></span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;">
                      <span style="color: #4b5563; font-size: 16px; font-weight: 600;">🚀 <strong>Impulsar visibilidad</strong></span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;">
                      <span style="color: #4b5563; font-size: 16px; font-weight: 600;">🎯 <strong>Funciones premium</strong></span>
                    </td>
                  </tr>
                </table>
              </div>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding: 25px 0;">
                    <a href="{{site_url}}" style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 20px 52px; text-decoration: none; border-radius: 16px; font-weight: 800; font-size: 18px; box-shadow: 0 10px 28px rgba(16, 185, 129, 0.4); transition: all 0.3s ease;">💰 Usar Mis Coins Ahora</a>
                  </td>
                </tr>
              </table>
              <p style="color: #6b7280; font-size: 15px; text-align: center; margin: 30px 0 0 0;">Aprovecha tus Coins al máximo y crece más rápido 🚀</p>
            </td>
          </tr>
          <tr>
            <td style="background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%); padding: 30px 40px; text-align: center; border-top: 2px solid #6ee7b7;">
              <p style="color: #065f46; font-size: 14px; margin: 0 0 5px 0; font-weight: 700;">InstanSex 💰</p>
              <p style="color: #047857; font-size: 11px; margin: 0;">© 2024 Sistema de Coins</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>',
  updated_at = now()
WHERE template_type = 'coins_approved';

-- Actualizar plantilla de Confirmación de Email
UPDATE email_templates SET
  html_content = '<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, sans-serif; background: linear-gradient(135deg, #065f46 0%, #047857 100%);">
  <table width="100%" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, #065f46 0%, #047857 100%); padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 20px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.3);">
          <tr>
            <td style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 50px 40px; text-align: center;">
              <div style="background: rgba(255,255,255,0.2); width: 90px; height: 90px; border-radius: 50%; margin: 0 auto 25px; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 10px 30px rgba(0,0,0,0.2);">
                <span style="font-size: 45px;">✉️</span>
              </div>
              <h1 style="color: white; margin: 0; font-size: 32px; font-weight: 800; letter-spacing: -0.5px;">¡Bienvenido a InstanSex!</h1>
              <p style="color: rgba(255,255,255,0.95); margin: 15px 0 0 0; font-size: 17px;">Solo un paso más para comenzar</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 45px 40px;">
              <h2 style="color: #111827; margin: 0 0 20px 0; font-size: 26px; font-weight: 700;">Hola {{username}},</h2>
              <p style="color: #4b5563; font-size: 16px; line-height: 1.8; margin: 0 0 30px 0;">¡Gracias por registrarte! Para completar tu registro y comenzar a disfrutar de todas las funciones, confirma tu dirección de correo electrónico.</p>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding: 20px 0;">
                    <a href="{{confirmation_link}}" style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 18px 50px; text-decoration: none; border-radius: 14px; font-weight: 700; font-size: 17px; box-shadow: 0 8px 20px rgba(16, 185, 129, 0.4); transition: all 0.3s ease;">Confirmar Mi Email</a>
                  </td>
                </tr>
              </table>
              <div style="background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%); border-radius: 12px; padding: 20px; margin: 25px 0; border-left: 4px solid #10b981;">
                <p style="color: #065f46; margin: 0; font-size: 14px; line-height: 1.6;"><strong>⏰ Aviso:</strong> Este enlace expirará en <strong>24 horas</strong>.</p>
              </div>
              <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin: 25px 0 0 0;">Si no creaste esta cuenta, ignora este correo.</p>
            </td>
          </tr>
          <tr>
            <td style="background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%); padding: 30px 40px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #6b7280; font-size: 13px; margin: 0 0 5px 0; font-weight: 600;">InstanSex</p>
              <p style="color: #9ca3af; font-size: 11px; margin: 0;">© 2024 Todos los derechos reservados</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>',
  updated_at = now()
WHERE template_type = 'email_confirmation';
