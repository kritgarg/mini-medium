import { supabase } from '../lib/supabase';

export async function getUserWithRole() {
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  
  if (sessionError || !session) {
    return { user: null, role: null };
  }

  const { user } = session;

  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single();

  if (userError) {
    console.error('Error fetching user role:', userError);
    // If not found in users table, default role could be checked, but returning viewer is safe
    return { user, role: 'viewer' };
  }

  return { user, role: userData?.role || 'viewer' };
}
