
'use client';

import { useState } from 'react';
import { createUserWithEmailAndPassword, signInWithPopup, updateProfile } from 'firebase/auth';
import { auth, db, googleProvider } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import { ServiceViewIcon, GoogleIcon } from '@/components/icons';
import { Separator } from '@/components/ui/separator';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

export default function SignUpPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<'client' | 'service'>('client');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const createUserProfile = async (user: any, name: string, selectedRole: 'client' | 'service') => {
    if (!user) return;
    const userRef = doc(db, 'users', user.uid);
    const docSnap = await getDoc(userRef);

    if (!docSnap.exists()) {
        const userData = {
            uid: user.uid,
            email: user.email,
            displayName: name,
            photoURL: user.photoURL,
            role: selectedRole,
            approved: selectedRole === 'client', // Auto-approve clients
        };
        await setDoc(userRef, userData);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Passwords do not match",
        description: "Please make sure your passwords match.",
      });
      return;
    }
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      await updateProfile(user, { displayName });
      await createUserProfile(user, displayName, role);
      router.push(role === 'client' ? '/' : '/pending-approval');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Failed to sign up",
        description: error.message,
      });
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      // For Google Sign-in, we need to know the role. We'll default to client.
      // A better UX would be to ask for the role after Google sign-in if it's the first time.
      await createUserProfile(user, user.displayName || 'Google User', 'client');
      router.push('/');
    } catch (error: any) {
      if (error.code !== 'auth/popup-closed-by-user') {
        toast({
            variant: "destructive",
            title: "Failed to sign up with Google",
            description: error.message,
        });
      }
    } finally {
        setGoogleLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background py-12">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
            <div className="flex justify-center items-center gap-3 mb-2">
                <ServiceViewIcon className="h-8 w-8 text-primary" />
                <CardTitle className="text-2xl font-bold">ServiceView</CardTitle>
            </div>
          <CardDescription>Create a new account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignUp} className="space-y-4">
            <div className="space-y-2">
                <Label>I am a...</Label>
                <RadioGroup defaultValue="client" onValueChange={(value) => setRole(value as 'client' | 'service')} className="flex gap-4">
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="client" id="r-client" />
                        <Label htmlFor="r-client" className='font-normal'>Client</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="service" id="r-service" />
                        <Label htmlFor="r-service" className='font-normal'>Service Provider</Label>
                    </div>
                </RadioGroup>
            </div>
             <div className="space-y-2">
              <Label htmlFor="displayName">Full Name</Label>
              <Input
                id="displayName"
                type="text"
                placeholder="John Doe"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm Password</Label>
              <Input
                id="confirm-password"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading || googleLoading}>
              {loading ? <LoaderCircle className="animate-spin" /> : 'Sign Up'}
            </Button>
          </form>
           <div className="relative my-4">
            <Separator />
            <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 bg-background px-2 text-xs text-muted-foreground">OR</span>
          </div>
          <Button variant="outline" className="w-full" disabled={loading || googleLoading} onClick={handleGoogleSignIn}>
            {googleLoading ? <LoaderCircle className="animate-spin" /> : <><GoogleIcon className="mr-2 h-4 w-4" /> Sign up with Google</>}
          </Button>
          <div className="mt-4 text-center text-sm">
            Already have an account?{' '}
            <Link href="/login" className="underline">
              Login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
