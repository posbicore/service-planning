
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
const clientRoutes = ['/', '/engagements'];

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

    const isAuthRoute = unauthenticatedRoutes.includes(pathname);

    // If user is not logged in
    if (!user) {
      if (!isAuthRoute) {
        router.push('/login');
      }
      return;
    }

    // If user is logged in, but we are still fetching their profile
    if (!userProfile) {
        // If we are on a page that requires auth, wait.
        if (!isAuthRoute) {
            return;
        }
    }

    // At this point, user is logged in.
    // If they are on an auth route, redirect them to their dashboard.
    if (isAuthRoute) {
      if (userProfile?.role === 'service') {
        router.push('/company');
      } else {
        router.push('/');
      }
      return;
    }
    
    // At this point, user is logged in and on an authenticated route.
    // We need to check for role-based access and approval status.
    if (userProfile) {
        const isServiceRoute = serviceRoutes.some(route => pathname.startsWith(route));
        const isClientRoute = clientRoutes.includes(pathname) || pathname.startsWith('/engagements');

        if (!userProfile.approved && pathname !== '/pending-approval') {
            router.push('/pending-approval');
            return;
        }

        if(userProfile.approved) {
            if (userProfile.role === 'client' && isServiceRoute) {
                router.push('/');
            } else if (userProfile.role === 'service' && isClientRoute) {
                router.push('/company');
            }
        }
    }

  }, [user, userProfile, loading, router, pathname]);

  // Show a global loader while we are resolving auth state
  // or if the user is logged in but we haven't fetched their profile yet on a protected route.
  const showLoader = loading || (!userProfile && !!user && !unauthenticatedRoutes.includes(pathname));

  if (showLoader) {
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
