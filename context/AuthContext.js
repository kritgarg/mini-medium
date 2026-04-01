'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserAndRole = async (sessionUser) => {
      if (!sessionUser) {
        setUser(null);
        setRole(null);
        setLoading(false);
        return;
      }
      setUser(sessionUser);
      // Fetch role from users table
      const { data, error } = await supabase
        .from('users')
        .select('role')
        .eq('id', sessionUser.id)
        .single();
      
      if (data) {
        setRole(data.role || 'viewer');
      } else {
        setRole('viewer');
      }
      setLoading(false);
    };

    // Initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      fetchUserAndRole(session?.user);
    });

    // Listen to auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      fetchUserAndRole(session?.user);
    });

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, role, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
