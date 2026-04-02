import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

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

    // Invite using Base44 native system (sends email automatically)
    await base44.asServiceRole.users.inviteUser(email, role === 'admin' ? 'admin' : 'user');

    // Store pending invitation record
    await base44.asServiceRole.entities.PendingInvitation.create({
      email,
      role,
      invited_by: user.email,
      invited_by_name: user.full_name || user.email,
      status: 'Pendiente',
    });

    return Response.json({ success: true, emailSent: true });
  } catch (error) {
    console.error('inviteUserAdmin error:', error.message);
    return Response.json({ error: error.message || 'Error al invitar usuario' }, { status: 500 });
  }
});