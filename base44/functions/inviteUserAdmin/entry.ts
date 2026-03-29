import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
const APP_URL = 'https://app.base44.com/login';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'No autorizado' }, { status: 401 });
    }
    if (user.role !== 'admin' && user.role !== 'developer') {
      return Response.json({ error: 'Solo administradores pueden invitar usuarios' }, { status: 403 });
    }

    const { email, role } = await req.json();
    if (!email || !role) {
      return Response.json({ error: 'Email y rol son requeridos' }, { status: 400 });
    }

    const roleLabel = role === 'admin' ? 'Administrador' :
                      role === 'Mesa de Control' ? 'Mesa de Control' :
                      role === 'Asesor' ? 'Asesor' :
                      role === 'Asistente de Dirección' ? 'Asistente de Dirección' : 'Usuario';

    let emailSent = false;
    let emailError = null;

    // Try to send via Resend
    if (RESEND_API_KEY) {
      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'Portal Makleri <onboarding@resend.dev>',
          to: [email],
          subject: 'Invitación al Portal Makleri',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; background: #f8fafc; border-radius: 12px;">
              <div style="background: #065f46; border-radius: 8px; padding: 24px; text-align: center; margin-bottom: 24px;">
                <h1 style="color: white; margin: 0; font-size: 24px;">Portal Makleri</h1>
              </div>
              <div style="background: white; border-radius: 8px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                <h2 style="color: #1e293b; margin-top: 0;">¡Has sido invitado!</h2>
                <p style="color: #475569; line-height: 1.6;">
                  <strong>${user.full_name || user.email}</strong> te ha invitado a unirte al Portal Makleri con el rol de <strong>${roleLabel}</strong>.
                </p>
                <p style="color: #475569; line-height: 1.6;">
                  Haz clic en el botón de abajo para acceder a la plataforma. Puedes registrarte con tu cuenta de Google o con tu correo electrónico.
                </p>
                <div style="text-align: center; margin: 32px 0;">
                  <a href="${APP_URL}" 
                     style="background: #059669; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 16px; display: inline-block;">
                    Acceder al Portal
                  </a>
                </div>
                <p style="color: #94a3b8; font-size: 13px; text-align: center; margin-bottom: 0;">
                  Si no esperabas esta invitación, puedes ignorar este correo.
                </p>
              </div>
            </div>
          `,
        }),
      });

      if (emailRes.ok) {
        emailSent = true;
      } else {
        const errData = await emailRes.json().catch(() => ({}));
        emailError = errData.message || emailRes.statusText;
        console.warn('Resend warning:', emailError);
      }
    }

    // Store pending invitation record regardless of email result
    await base44.asServiceRole.entities.PendingInvitation.create({
      email,
      role,
      invited_by: user.email,
      invited_by_name: user.full_name || user.email,
      status: 'Pendiente',
    });

    return Response.json({ 
      success: true, 
      emailSent,
      emailError,
      accessUrl: APP_URL,
    });
  } catch (error) {
    console.error('inviteUserAdmin error:', error.message);
    return Response.json({ error: error.message || 'Error al invitar usuario' }, { status: 500 });
  }
});