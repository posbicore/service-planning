
'use client';

import { useEffect, useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from './auth/provider';
import Header from '@/components/dashboard/Header';
import { LoaderCircle, LayoutDashboard } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface Engagement {
    id: string;
    name: string;
    // Add other engagement properties here if needed for the list view
}

export default function ClientDashboard() {
  const { user, userProfile } = useAuth();
  const [engagements, setEngagements] = useState<Engagement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userProfile?.role === 'client' && user) {
      const fetchEngagements = async () => {
        setLoading(true);
        const q = query(collection(db, 'engagements'), where('clientIds', 'array-contains', user.uid));
        const querySnapshot = await getDocs(q);
        const userEngagements = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Engagement));
        setEngagements(userEngagements);
        setLoading(false);
      };
      fetchEngagements();
    } else {
        setLoading(false);
    }
  }, [user, userProfile]);

  if (loading) {
      return (
          <div className="flex items-center justify-center h-screen bg-background">
            <LoaderCircle className="w-12 h-12 animate-spin text-primary" />
          </div>
      );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8">
        <div className="mb-8">
            <h1 className="text-3xl font-bold">Your Engagements</h1>
            <p className="text-muted-foreground">Select an engagement to view its dashboard.</p>
        </div>
        {engagements.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {engagements.map(engagement => (
                    <Card key={engagement.id}>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <LayoutDashboard className="text-primary"/>
                                {engagement.name}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                             <Link href={`/engagements/${engagement.id}`} passHref>
                                <Button className="w-full">View Dashboard</Button>
                            </Link>
                        </CardContent>
                    </Card>
                ))}
            </div>
        ) : (
            <div className="text-center py-12">
                <p className="text-muted-foreground">You have no engagements assigned to you yet.</p>
            </div>
        )}

      </main>
    </div>
  );
}
