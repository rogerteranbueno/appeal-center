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
            name: 'Esmeralda Alfaro',
            position: 'Directora general',
            area: 'Dirección',
            role: 'admin'
          },
          { 
            email: 'mesadecontrolmakleri@gmail.com', 
            name: 'Janeth Coronel',
            position: 'Especialista en gestión de trámites y control documental',
            area: 'Mesa de control',
            role: 'user'
          },
          { 
            email: 'auxiliarmakleri@gmail.com', 
            name: 'Nathaly Elenes',
            position: 'Asistente ejecutiva de dirección general',
            area: 'Administrativa',
            role: 'user'
          },
          { 
            email: 'gestionmakleri@gmail.com', 
            name: 'Esmeralda Ortega',
            position: 'Gerente de estrategia comercial',
            area: 'Gestión comercial',
            role: 'admin'
          },
          { 
            email: 'coordinacionmakleri@gmail.com', 
            name: 'Erik Ortega',
            position: 'Coordinador comercial',
            area: 'Coordinación',
            role: 'user'
          },
          { 
            email: 'moramarpaola@gmail.com', 
            name: 'Paola Morales',
            position: 'Asesor Financiero Senior',
            area: 'Asesoría',
            role: 'user'
          }
        ];

        for (const userData of usersToInvite) {
          try {
            // Check if user already exists
            const existingUsers = await base44.entities.User.filter({ email: userData.email });
            
            if (existingUsers.length === 0) {
              // Invite user
              await base44.users.inviteUser(userData.email, userData.role);
              
              // Wait a bit and update user data
              await new Promise(resolve => setTimeout(resolve, 2000));
              const users = await base44.entities.User.filter({ email: userData.email });
              if (users[0]) {
                await base44.entities.User.update(users[0].id, { 
                  full_name: userData.name,
                  position: userData.position,
                  area: userData.area
                });
              }
            } else {
              // Update user data if exists
              await base44.entities.User.update(existingUsers[0].id, { 
                full_name: userData.name,
                position: userData.position,
                area: userData.area
              });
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