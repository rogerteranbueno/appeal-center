import { base44 } from '@/api/base44Client';

/**
 * When a user logs in with role "user" (default/no role),
 * check if there's a PendingInvitation for their email and assign the role.
 * Returns true if a role was assigned (so caller can reload the page).
 */
export async function assignRoleFromInvitation(user) {
  if (!user?.email) return false;

  try {
    const invitations = await base44.entities.PendingInvitation.filter({
      email: user.email,
      status: 'Pendiente',
    });

    if (!invitations || invitations.length === 0) return false;

    // Use the most recent invitation (sorted by created_date desc)
    const invitation = invitations.sort((a, b) =>
      new Date(b.created_date) - new Date(a.created_date)
    )[0];
    const roleToAssign = invitation.role;

    if (!roleToAssign || roleToAssign === 'user') return false;

    console.log(`Auto-assigning role "${roleToAssign}" to ${user.email}`);

    // Update the user's role
    await base44.auth.updateMe({ role: roleToAssign });

    // Mark invitation as accepted
    await base44.entities.PendingInvitation.update(invitation.id, { status: 'Aceptada' });

    return true;
  } catch (err) {
    console.error('assignRoleFromInvitation error:', err);
    return false;
  }
}