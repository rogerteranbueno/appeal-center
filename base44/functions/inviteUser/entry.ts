import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const { email, role } = await req.json();
    if (!email || !role) {
      return Response.json({ error: 'Email y rol son requeridos' }, { status: 400 });
    }

    // Invite user — must use user auth context (admin caller)
    await base44.auth.inviteUser(email, role);

    // Send invitation email via Resend
    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
    if (RESEND_API_KEY) {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'Portal Makleri <onboarding@resend.dev>',
          // NOTE: While Resend domain is unverified, 'to' must be your verified email.
          // After verifying a domain at resend.com/domains, change 'from' to noreply@yourdomain.com
          to: [email],
          subject: '¡Te han invitado al Portal Makleri!',
          html: `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f1f5f9;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
          
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#064e3b 0%,#065f46 50%,#047857 100%);padding:40px 40px 32px;text-align:center;">
              <div style="display:inline-block;background:rgba(255,255,255,0.15);border-radius:12px;padding:12px 28px;margin-bottom:16px;">
                <span style="color:#ffffff;font-size:14px;font-weight:600;letter-spacing:2px;text-transform:uppercase;">Portal</span>
                <span style="color:#6ee7b7;font-size:22px;font-weight:800;letter-spacing:1px;display:block;line-height:1.1;">Makleri</span>
              </div>
              <h1 style="color:#ffffff;font-size:26px;font-weight:700;margin:0;line-height:1.3;">¡Bienvenido al equipo!</h1>
              <p style="color:#a7f3d0;font-size:15px;margin:8px 0 0;">Has sido invitado a unirte al Portal Makleri</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px;">
              <p style="color:#374151;font-size:16px;line-height:1.6;margin:0 0 16px;">Hola,</p>
              <p style="color:#374151;font-size:16px;line-height:1.6;margin:0 0 24px;">
                Un administrador te ha invitado a unirte al <strong style="color:#065f46;">Portal Makleri</strong> 
                con el rol de <span style="display:inline-block;background:#d1fae5;color:#065f46;padding:2px 10px;border-radius:20px;font-weight:600;font-size:14px;">${role}</span>.
              </p>

              <!-- Features -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border-radius:8px;padding:0;margin-bottom:32px;">
                <tr><td style="padding:20px 24px;">
                  <p style="color:#64748b;font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:1px;margin:0 0 12px;">Con tu acceso podrás:</p>
                  <div style="display:flex;align-items:center;margin-bottom:8px;">
                    <span style="color:#059669;font-size:16px;margin-right:10px;">✓</span>
                    <span style="color:#374151;font-size:14px;">Gestionar créditos y clientes</span>
                  </div>
                  <div style="display:flex;align-items:center;margin-bottom:8px;">
                    <span style="color:#059669;font-size:16px;margin-right:10px;">✓</span>
                    <span style="color:#374151;font-size:14px;">Consultar comisiones y renovaciones</span>
                  </div>
                  <div style="display:flex;align-items:center;">
                    <span style="color:#059669;font-size:16px;margin-right:10px;">✓</span>
                    <span style="color:#374151;font-size:14px;">Acceder a reportes y seguimiento</span>
                  </div>
                </td></tr>
              </table>

              <!-- CTA Button -->
              <div style="text-align:center;margin-bottom:32px;">
                <a href="https://portal-makleri.base44.app" 
                   style="display:inline-block;background:linear-gradient(135deg,#059669,#047857);color:#ffffff;font-size:16px;font-weight:700;padding:16px 40px;border-radius:8px;text-decoration:none;letter-spacing:0.5px;box-shadow:0 4px 12px rgba(5,150,105,0.35);">
                  Acceder al Portal →
                </a>
              </div>

              <p style="color:#9ca3af;font-size:13px;text-align:center;margin:0;">
                Si tienes algún problema para acceder, contacta a tu administrador.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#064e3b;padding:20px 40px;text-align:center;">
              <p style="color:#6ee7b7;font-size:12px;margin:0;font-weight:600;">Portal Makleri · Sistema de Gestión de Créditos</p>
              <p style="color:#34d399;font-size:11px;margin:4px 0 0;opacity:0.7;">Este es un correo automático, por favor no respondas.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
          `,
        }),
      });
      const resendData = await resendRes.json();
      console.log('Resend response:', JSON.stringify(resendData));
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error('inviteUser error:', error.message);
    return Response.json({ error: error.message || 'Error al invitar usuario' }, { status: 500 });
  }
});