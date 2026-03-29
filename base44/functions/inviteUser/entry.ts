import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'No autenticado' }, { status: 401 });
    }

    const { email, role } = await req.json();
    if (!email || !role) {
      return Response.json({ error: 'Email y rol son requeridos' }, { status: 400 });
    }

    // Invite user via base44
    await base44.auth.inviteUser(email, role);

    // Send invitation email via Resend
    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
    if (RESEND_API_KEY) {
      const appUrl = 'https://app.base44.com';
      await fetch('https://api.resend.com/emails', {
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
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
              <h2 style="color: #065f46;">¡Bienvenido al Portal Makleri!</h2>
              <p>Has sido invitado a unirte al Portal Makleri como <strong>${role}</strong>.</p>
              <p>Haz clic en el siguiente botón para acceder a tu cuenta:</p>
              <a href="${appUrl}" style="display: inline-block; background-color: #059669; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; margin: 16px 0;">
                Acceder al Portal
              </a>
              <p style="color: #6b7280; font-size: 14px; margin-top: 24px;">
                Si tienes algún problema, contacta a tu administrador.
              </p>
            </div>
          `,
        }),
      });
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error('inviteUser error:', error.message);
    return Response.json({ error: error.message || 'Error al invitar usuario' }, { status: 500 });
  }
});