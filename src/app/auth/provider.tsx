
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
  companyName?: string;
}

const AuthContext = createContext<{ user: User | null; userProfile: UserProfile | null; loading: boolean; }>({ user: null, userProfile: null, loading: true });

export function useAuth() {
  return useContext(AuthContext);
}

const unauthenticatedRoutes = ['/login', '/signup'];
const serviceRoutes = ['/company'];
const clientRoutes = ['/']; 
const authenticatedRoutes = ['/profile', '/pending-approval'];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      setAuthLoading(false);
      if (user) {
        setProfileLoading(true);
        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          setUserProfile(userDoc.data() as UserProfile);
        } else {
          setUserProfile(null);
        }
        setProfileLoading(false);
      } else {
        setUserProfile(null);
        setProfileLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (authLoading || profileLoading) return;

    const isAuthRoute = unauthenticatedRoutes.includes(pathname);
    const isGenericAuthenticatedRoute = authenticatedRoutes.includes(pathname);
    const isEngagementRoute = pathname.startsWith('/engagements');

    // If user is not logged in
    if (!user) {
      if (!isAuthRoute && !isGenericAuthenticatedRoute) {
        router.push('/login');
      } else if (isGenericAuthenticatedRoute) {
        router.push('/login');
      }
      return;
    }

    // At this point, user is logged in.
    if (!userProfile) {
        if (isAuthRoute) {
             if (pathname === '/login') router.push('/');
             if (pathname === '/signup') router.push('/');
        }
        return;
    }

    // At this point, user is logged in AND has a profile.
    if (isAuthRoute) {
      if (userProfile.role === 'service') {
        router.push('/company');
      } else {
        router.push('/');
      }
      return;
    }
    
    // Role-based access and approval status checks.
    if (!userProfile.approved && !isGenericAuthenticatedRoute) {
        router.push('/pending-approval');
        return;
    }

    if(userProfile.approved && pathname === '/pending-approval') {
         if (userProfile.role === 'service') {
            router.push('/company');
        } else {
            router.push('/');
        }
        return;
    }

    if(userProfile.approved) {
        const isServiceRoute = serviceRoutes.some(route => pathname.startsWith(route));
        
        // Exact match for client routes to avoid catching `/engagements`
        const isClientOnlyRoute = clientRoutes.includes(pathname);

        if (userProfile.role === 'client') {
            if (isServiceRoute) {
                router.push('/');
            }
        } else if (userProfile.role === 'service') {
            // Service users can access engagements, so we skip the redirect if they are on an engagement page.
            if (isClientOnlyRoute && !isEngagementRoute) {
                router.push('/company');
            }
        }
    }

  }, [user, userProfile, authLoading, profileLoading, router, pathname]);

  const loading = authLoading || profileLoading;

  if (loading && !unauthenticatedRoutes.includes(pathname)) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoaderCircle className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, userProfile, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
