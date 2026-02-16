import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';

export default function InitialUsersSetup() {
  const [setupComplete, setSetupComplete] = useState(false);

  useEffect(() => {
    const setupInitialUsers = async () => {
      // Check if setup already ran
      const setupFlag = localStorage.getItem('initial_users_setup_complete');
      if (setupFlag) return;

      try {
        const currentUser = await base44.auth.me();
        if (currentUser.role !== 'admin') return;

        const usersToInvite = [
          { 
            email: 'coorporativomakleri@gmail.com', 
            name: 'Esmeralda Alfaro Dagnino',
            role: 'admin'
          },
          { 
            email: 'portalmakleri@gmail.com', 
            name: 'Esmeralda Alfaro',
            role: 'admin'
          },
          { 
            email: 'joserogelioteran@gmail.com', 
            name: 'Jose Rogelio Teran',
            role: 'admin'
          }
        ];

        for (const userData of usersToInvite) {
          try {
            // Check if user already exists
            const existingUsers = await base44.entities.User.filter({ email: userData.email });
            
            if (existingUsers.length === 0) {
              // Invite user
              await base44.users.inviteUser(userData.email, userData.role);
              
              // Wait a bit and update name
              await new Promise(resolve => setTimeout(resolve, 2000));
              const users = await base44.entities.User.filter({ email: userData.email });
              if (users[0]) {
                await base44.entities.User.update(users[0].id, { full_name: userData.name });
              }
            } else if (!existingUsers[0].full_name || existingUsers[0].full_name === '') {
              // Update name if missing
              await base44.entities.User.update(existingUsers[0].id, { full_name: userData.name });
            }
          } catch (err) {
            console.log(`User ${userData.email} might already exist:`, err);
          }
        }

        localStorage.setItem('initial_users_setup_complete', 'true');
        setSetupComplete(true);
      } catch (error) {
        console.log('Setup error:', error);
      }
    };

    setupInitialUsers();
  }, []);

  return null;
}