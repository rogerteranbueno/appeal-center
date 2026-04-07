import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

// This function is triggered by the entity automation when a new User is created.
// It looks for a PendingInvitation matching the user's email and assigns the role.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json();

    const { data: userData, event } = payload;

    if (event?.type !== 'create') {
      return Response.json({ skipped: true });
    }

    const userEmail = userData?.email;
    if (!userEmail) {
      console.log('No email in user data, skipping');
      return Response.json({ skipped: true });
    }

    console.log('New user registered:', userEmail);

    // Find pending invitation for this email
    const invitations = await base44.asServiceRole.entities.PendingInvitation.filter({
      email: userEmail,
      status: 'Pendiente',
    });

    if (!invitations || invitations.length === 0) {
      console.log('No pending invitation found for:', userEmail);
      return Response.json({ assigned: false, reason: 'No pending invitation' });
    }

    // Use the most recent invitation (sort by created_date desc)
    const invitation = invitations.sort((a, b) =>
      new Date(b.created_date) - new Date(a.created_date)
    )[0];
    const roleToAssign = invitation.role;

    console.log(`Assigning role "${roleToAssign}" to user ${userEmail}`);

    // Get the actual user record to update
    const users = await base44.asServiceRole.entities.User.filter({ email: userEmail });
    if (!users || users.length === 0) {
      console.log('User not found in User entity for email:', userEmail);
      return Response.json({ assigned: false, reason: 'User not found' });
    }

    const user = users[0];

    // Skip if user already has a real role (don't overwrite)
    if (user.role && user.role !== 'user') {
      console.log(`User ${userEmail} already has role "${user.role}", skipping`);
      return Response.json({ assigned: false, reason: 'User already has a role' });
    }

    // Assign the role
    await base44.asServiceRole.entities.User.update(user.id, { role: roleToAssign });

    // Mark invitation as accepted
    await base44.asServiceRole.entities.PendingInvitation.update(invitation.id, {
      status: 'Aceptada',
    });

    console.log(`✅ Role "${roleToAssign}" assigned to ${userEmail}`);

    return Response.json({ assigned: true, role: roleToAssign, email: userEmail });
  } catch (error) {
    console.error('assignRoleOnRegister error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});