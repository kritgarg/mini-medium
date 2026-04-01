'use client';

import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { useRouter } from 'next/navigation';

export default function Navbar() {
  const { user, role, loading } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  return (
    <nav className="p-4 flex justify-between items-center relative z-50">
      <div className="flex items-center space-x-2">
        <Link href="/" className="font-mono text-sm tracking-widest font-bold bg-white text-black px-4 py-2 rounded-full uppercase border border-white hover:bg-black hover:text-white transition-colors duration-200">
          MiniMedium
        </Link>
      </div>
      <div className="flex items-center space-x-2 font-mono text-xs uppercase tracking-wider font-bold">
        {!loading && (
          <>
            {user ? (
              <>
                <div className="hidden sm:inline-block px-4 py-2 rounded-full bg-white text-black border border-white">
                  HI, {user.email?.split('@')[0]}
                  {(role === 'author' || role === 'admin') && (
                    <span className="ml-2 text-primary">[{role}]</span>
                  )}
                </div>
                {(role === 'author' || role === 'admin') && (
                  <Link
                    href="/create-post"
                    className="px-4 py-2 rounded-full bg-primary text-white hover:bg-black transition-colors"
                  >
                    WRITE
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-full bg-black text-white hover:bg-primary transition-colors focus:outline-none"
                >
                  LOGOUT
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-full bg-white text-black hover:bg-black hover:text-white transition-colors border border-white"
                >
                  LOG IN
                </Link>
                <Link
                  href="/signup"
                  className="px-4 py-2 rounded-full bg-black text-white hover:bg-primary transition-colors"
                >
                  SIGN UP
                </Link>
              </>
            )}
          </>
        )}
      </div>
    </nav>
  );
}
