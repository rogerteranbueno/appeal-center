import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'No autenticado' }, { status: 401 });
    }

    // Allow both admin and developer roles to invite users
    if (user.role !== 'admin' && user.role !== 'developer') {
      return Response.json({ error: 'Sin permisos para invitar usuarios' }, { status: 403 });
    }

    const { email, role } = await req.json();

    if (!email || !role) {
      return Response.json({ error: 'Email y rol son requeridos' }, { status: 400 });
    }

    // inviteUser via service role to bypass the admin restriction
    await base44.asServiceRole.users.inviteUser(email, role);

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message || 'Error al invitar usuario' }, { status: 500 });
  }
});