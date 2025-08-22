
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
// This now correctly identifies any page under /engagements as a client route.
const clientRoutes = ['/']; 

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

    // If user is not logged in
    if (!user) {
      if (!isAuthRoute) {
        router.push('/login');
      }
      return;
    }

    // At this point, user is logged in.
    // If we are on a page that requires auth, but their firestore profile hasn't loaded or doesn't exist
    if (!userProfile) {
        // If they are on an auth route, redirect them away to prevent issues.
        // A new user might not have a profile yet, they get redirected to '/' by default after signup.
        if (isAuthRoute) {
             if (pathname === '/login') router.push('/');
             if (pathname === '/signup') router.push('/');
        }
        // For other routes, we might wait or handle this case. For now, we'll let it pass
        // to avoid loops, but ideally, all logged-in users should have a profile.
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
    const isServiceRoute = serviceRoutes.some(route => pathname.startsWith(route));
    const isClientRoute = clientRoutes.some(p => pathname === p || (p.endsWith('/') ? pathname.startsWith(p) : pathname.startsWith(p + '/')));
    const isEngagementRoute = pathname.startsWith('/engagements');


    if (!userProfile.approved && pathname !== '/pending-approval') {
        router.push('/pending-approval');
        return;
    }

    if(userProfile.approved) {
        if (userProfile.role === 'client' && isServiceRoute) {
            router.push('/');
        } else if (userProfile.role === 'service' && isClientRoute) {
            router.push('/company');
        } else if (userProfile.role === 'client' && isEngagementRoute) {
           // Allow clients on engagement routes
        }
    }

  }, [user, userProfile, authLoading, profileLoading, router, pathname]);

  if (authLoading || profileLoading) {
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
