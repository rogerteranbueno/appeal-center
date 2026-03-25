import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Verify the caller is authenticated
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'No autenticado' }, { status: 401 });
    }

    const { email, role } = await req.json();
    if (!email || !role) {
      return Response.json({ error: 'Email y rol son requeridos' }, { status: 400 });
    }

    // In backend functions, auth.inviteUser runs with elevated app-level permissions
    await base44.auth.inviteUser(email, role);

    return Response.json({ success: true });
  } catch (error) {
    console.error('inviteUser error:', error.message);
    return Response.json({ error: error.message || 'Error al invitar usuario' }, { status: 500 });
  }
});