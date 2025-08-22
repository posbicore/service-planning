
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/app/auth/provider';
import Header from '@/components/dashboard/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { doc, updateDoc } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import { LoaderCircle, User, Building } from 'lucide-react';
import { updateProfile } from 'firebase/auth';

export default function ProfilePage() {
  const { user, userProfile, loading: authLoading } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName || '');
      if (userProfile.role === 'service') {
        setCompanyName(userProfile.companyName || '');
      }
    }
  }, [userProfile]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    try {
      const userDocRef = doc(db, 'users', user.uid);
      const dataToUpdate: { displayName: string; companyName?: string } = {
        displayName: displayName,
      };

      if (userProfile?.role === 'service') {
        dataToUpdate.companyName = companyName;
      }
      
      // Update Firestore document
      await updateDoc(userDocRef, dataToUpdate);

      // Update auth profile
      if(auth.currentUser) {
        await updateProfile(auth.currentUser, { displayName: displayName });
      }

      toast({
        title: "Profile updated successfully",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Failed to update profile",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoaderCircle className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 w-full max-w-2xl mx-auto p-4 md:p-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <User className="w-6 h-6 text-primary" />
              Your Profile
            </CardTitle>
            <CardDescription>Manage your personal and company information.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdateProfile} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={user?.email || ''} disabled />
                 <p className="text-xs text-muted-foreground">Email address cannot be changed.</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="displayName">Full Name</Label>
                <Input
                  id="displayName"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>
              {userProfile?.role === 'service' && (
                <div className="space-y-2">
                   <Label htmlFor="companyName" className="flex items-center gap-2">
                    <Building className="w-4 h-4" />
                    Company Name
                  </Label>
                  <Input
                    id="companyName"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Your Company Inc."
                  />
                </div>
              )}
              <Button type="submit" disabled={loading}>
                {loading ? <LoaderCircle className="animate-spin" /> : 'Save Changes'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
