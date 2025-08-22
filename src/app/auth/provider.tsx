
'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { usePathname, useRouter } from 'next/navigation';
import { LoaderCircle } from 'lucide-react';

interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: 'service' | 'client';
  approved: boolean;
}

const AuthContext = createContext<{ user: User | null; userProfile: UserProfile | null }>({ user: null, userProfile: null });

export function useAuth() {
  return useContext(AuthContext);
}

const unauthenticatedRoutes = ['/login', '/signup'];
const serviceRoutes = ['/company'];
const clientRoutes = ['/'];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          setUserProfile(userDoc.data() as UserProfile);
        } else {
          // This case might happen if a user is in Auth but not in Firestore.
          // You might want to log them out or create a default profile.
          setUserProfile(null);
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (loading) return;

    const isUnauthenticatedRoute = unauthenticatedRoutes.includes(pathname);
    const isServiceRoute = serviceRoutes.some(route => pathname.startsWith(route));
    const isClientRoute = clientRoutes.includes(pathname) || pathname.startsWith('/engagements');

    if (!user) {
      if (!isUnauthenticatedRoute) {
        router.push('/login');
      }
    } else {
      // User is logged in
      if (isUnauthenticatedRoute) {
        if (userProfile?.role === 'service') {
            router.push('/company');
        } else {
            router.push('/');
        }
      } else if (userProfile) {
        if (!userProfile.approved && pathname !== '/pending-approval') {
          router.push('/pending-approval');
        } else if (userProfile.approved) {
          if (userProfile.role === 'client' && isServiceRoute) {
            router.push('/'); // Don't allow client to access company routes
          } else if (userProfile.role === 'service' && isClientRoute) {
            router.push('/company'); // Don't allow service to access client routes
          }
        }
      }
    }
  }, [user, userProfile, loading, router, pathname]);

  if (loading || (user && !userProfile && !unauthenticatedRoutes.includes(pathname))) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoaderCircle className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, userProfile }}>
      {children}
    </AuthContext.Provider>
  );
}
