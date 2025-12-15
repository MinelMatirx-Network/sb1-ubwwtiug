import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface EmailSettings {
  smtp_from_email: string;
  smtp_from_name: string;
  is_enabled: boolean;
  resend_api_key?: string;
  test_email?: string;
}

interface EmailTemplate {
  subject: string;
  html_content: string;
  text_content: string;
  is_active: boolean;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { email } = await req.json();

    if (!email) {
      throw new Error("Email is required");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: settings, error: settingsError } = await supabase
      .from("email_settings")
      .select("*")
      .single();

    if (settingsError || !settings) {
      throw new Error("Email settings not configured");
    }

    const emailSettings = settings as EmailSettings;

    if (!emailSettings.is_enabled || !emailSettings.resend_api_key) {
      throw new Error("Email sending is not enabled");
    }

    const { data: template, error: templateError } = await supabase
      .from("email_templates")
      .select("*")
      .eq("template_type", "password_reset")
      .eq("is_active", true)
      .single();

    if (templateError || !template) {
      throw new Error("Email template not found or not active");
    }

    const emailTemplate = template as EmailTemplate;

    const { data: userData, error: userError } = await supabase.auth.admin.listUsers();
    
    if (userError) {
      throw new Error("Error fetching users");
    }

    const user = userData.users.find(u => u.email === email);

    if (!user) {
      return new Response(
        JSON.stringify({
          success: true,
          message: "Si el correo existe en nuestro sistema, recibirás un enlace de recuperación.",
        }),
        {
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("username, display_name")
      .eq("id", user.id)
      .single();

    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    const { error: tokenError } = await supabase
      .from("password_reset_tokens")
      .insert({
        user_id: user.id,
        token: token,
        email: email,
        expires_at: expiresAt.toISOString(),
      });

    if (tokenError) {
      throw new Error("Error creating reset token");
    }

    const resetUrl = `${req.headers.get("origin") || "http://localhost:5173"}/reset-password?token=${token}`;
    
    const username = profile?.display_name || profile?.username || user.email?.split("@")[0] || "Usuario";
    const currentDate = new Date().toLocaleDateString("es-ES", { 
      year: "numeric", 
      month: "long", 
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });

    let htmlContent = emailTemplate.html_content
      .replace(/\{\{username\}\}/g, username)
      .replace(/\{\{email\}\}/g, email)
      .replace(/\{\{reset_link\}\}/g, resetUrl)
      .replace(/\{\{site_name\}\}/g, "InstanSex")
      .replace(/\{\{date\}\}/g, currentDate);

    let textContent = emailTemplate.text_content
      .replace(/\{\{username\}\}/g, username)
      .replace(/\{\{email\}\}/g, email)
      .replace(/\{\{reset_link\}\}/g, resetUrl)
      .replace(/\{\{site_name\}\}/g, "InstanSex")
      .replace(/\{\{date\}\}/g, currentDate);

    let emailSent = false;
    let emailError = null;
    const isTestingEmail = emailSettings.smtp_from_email === "onboarding@resend.dev";
    const canSendToThisEmail = !isTestingEmail || (emailSettings.test_email && email.toLowerCase() === emailSettings.test_email.toLowerCase());

    if (isTestingEmail && !canSendToThisEmail) {
      emailError = `El dominio de correo no está verificado. Solo puedes enviar correos de prueba a ${emailSettings.test_email || 'el email del administrador'}. Para enviar a cualquier dirección, verifica un dominio en resend.com/domains`;
    } else {
      try {
        const resendResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${emailSettings.resend_api_key}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: `${emailSettings.smtp_from_name} <${emailSettings.smtp_from_email}>`,
            to: [email],
            subject: emailTemplate.subject,
            html: htmlContent,
            text: textContent,
          }),
        });

        if (!resendResponse.ok) {
          const errorData = await resendResponse.json();
          emailError = errorData.message || resendResponse.statusText;
        } else {
          emailSent = true;
        }
      } catch (error: any) {
        emailError = error.message;
      }
    }

    if (emailSent) {
      return new Response(
        JSON.stringify({
          success: true,
          message: "Si el correo existe en nuestro sistema, recibirás un enlace de recuperación.",
        }),
        {
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    } else {
      return new Response(
        JSON.stringify({
          success: false,
          emailConfigError: true,
          error: emailError || `No se pudo enviar el correo. Por favor contacta al administrador.`,
          token: token,
        }),
        {
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }
  } catch (error: any) {
    console.error("Error in request-password-reset:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || "Error al procesar la solicitud",
      }),
      {
        status: 400,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});