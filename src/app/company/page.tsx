
'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/dashboard/Header';
import { Button } from '@/components/ui/button';
import { collection, query, where, getDocs, doc, updateDoc, addDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/app/auth/provider';
import { LoaderCircle, User, Briefcase, PlusCircle, CheckCircle, Users } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import Link from 'next/link';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Client {
  uid: string;
  displayName: string;
  email: string;
  approved: boolean;
}

interface Engagement {
    id: string;
    name: string;
    clientIds: string[];
    clientNames?: string[];
}

const initialTimelineData = [
  { id: 1, title: 'Initial Consultation', expectedStartDate: new Date().toISOString(), expectedEndDate: new Date().toISOString(), status: 'pending', description: 'Kick-off meeting.', details: [], documents: [] },
  { id: 2, title: 'Stage 1', expectedStartDate: new Date().toISOString(), expectedEndDate: new Date().toISOString(), status: 'pending', description: 'First stage of the project.', details: [], documents: [] },
];


export default function CompanyDashboard() {
  const { user, userProfile } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [engagements, setEngagements] = useState<Engagement[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false)
  const [newEngagementName, setNewEngagementName] = useState("")
  const [selectedClientIds, setSelectedClientIds] = useState<string[]>([])
  const { toast } = useToast()

  const fetchData = async () => {
    if (userProfile?.role !== 'service') return;
    setLoading(true);

    // Fetch Clients
    const clientsQuery = query(collection(db, 'users'), where('role', '==', 'client'));
    const clientsSnapshot = await getDocs(clientsQuery);
    const clientsData = clientsSnapshot.docs.map(doc => ({...doc.data(), uid: doc.id} as Client));
    setClients(clientsData);

    // Fetch Engagements
    const engagementsQuery = query(collection(db, 'engagements'));
    const engagementsSnapshot = await getDocs(engagementsQuery);
    const engagementsData = engagementsSnapshot.docs.map(doc => {
        const data = doc.data();
        const clientNames = (data.clientIds || []).map((id: string) => {
            return clientsData.find(c => c.uid === id)?.displayName || 'Unknown';
        });

        return { 
            id: doc.id,
            name: data.name,
            clientIds: data.clientIds || [],
            clientNames: clientNames,
        } as Engagement
    });
    setEngagements(engagementsData);

    setLoading(false);
  };


  useEffect(() => {
    fetchData();
  }, [user, userProfile]);

  const handleApproveClient = async (uid: string) => {
    try {
        const clientRef = doc(db, 'users', uid);
        await updateDoc(clientRef, { approved: true });
        toast({ title: "Client approved!", description: "They can now access their dashboard." });
        fetchData(); // Refresh data
    } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "Could not approve client." });
        console.error(error);
    }
  };

  const handleCreateEngagement = async () => {
    if (!newEngagementName || selectedClientIds.length === 0) {
      toast({ variant: "destructive", title: "Missing fields", description: "Please provide a name and select at least one client." });
      return;
    }
    try {
        await addDoc(collection(db, 'engagements'), {
            name: newEngagementName,
            clientIds: selectedClientIds,
            timeline: initialTimelineData,
            progress: 0,
            currentStage: "Initial Consultation",
            nextSteps: [],
        });
        toast({ title: "Engagement created!", description: `${newEngagementName} has been created.` });
        setOpen(false);
        setNewEngagementName("");
        setSelectedClientIds([]);
        fetchData(); // Refresh data
    } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "Could not create engagement." });
        console.error(error)
    }
  }
  
  const handleClientSelection = (clientId: string, checked: boolean) => {
    setSelectedClientIds(prev => {
        if (checked) {
            return [...prev, clientId];
        } else {
            return prev.filter(id => id !== clientId);
        }
    });
  }


  if (loading) {
    return <div className="flex items-center justify-center h-screen"><LoaderCircle className="w-12 h-12 animate-spin text-primary" /></div>;
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8">

        <div className="grid gap-8 lg:grid-cols-2">
            {/* Clients Management */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div className='flex items-center gap-3'>
                        <User className="w-6 h-6 text-primary" />
                        <CardTitle>Clients</CardTitle>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {clients.map(client => (
                                <TableRow key={client.uid}>
                                    <TableCell>{client.displayName}</TableCell>
                                    <TableCell>{client.email}</TableCell>
                                    <TableCell>{client.approved ? 'Approved' : 'Pending'}</TableCell>
                                    <TableCell>
                                    {!client.approved && (
                                        <Button size="sm" onClick={() => handleApproveClient(client.uid)}>
                                            <CheckCircle className='mr-2' /> Approve
                                        </Button>
                                    )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Engagements Management */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                     <div className='flex items-center gap-3'>
                        <Briefcase className="w-6 h-6 text-primary" />
                        <CardTitle>Engagements</CardTitle>
                    </div>
                    <Dialog open={open} onOpenChange={setOpen}>
                        <DialogTrigger asChild>
                            <Button><PlusCircle className='mr-2' /> New Engagement</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                            <DialogTitle>Create New Engagement</DialogTitle>
                            <DialogDescription>
                                Fill in the details to create a new project dashboard for a client.
                            </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="name" className="text-right">Name</Label>
                                    <Input id="name" value={newEngagementName} onChange={(e) => setNewEngagementName(e.target.value)} className="col-span-3" />
                                </div>
                                <div className="grid grid-cols-4 items-start gap-4">
                                    <Label htmlFor="client" className="text-right pt-2">Clients</Label>
                                     <ScrollArea className="h-40 w-full rounded-md border col-span-3 p-4">
                                        <div className="space-y-4">
                                            {clients.filter(c => c.approved).map(client => (
                                                <div key={client.uid} className="flex items-center space-x-2">
                                                    <Checkbox 
                                                        id={`client-${client.uid}`} 
                                                        onCheckedChange={(checked) => handleClientSelection(client.uid, !!checked)}
                                                        checked={selectedClientIds.includes(client.uid)}
                                                    />
                                                    <Label htmlFor={`client-${client.uid}`} className="font-normal w-full">
                                                        <div className="flex justify-between">
                                                            <span>{client.displayName}</span>
                                                            <span className="text-muted-foreground">{client.email}</span>
                                                        </div>
                                                    </Label>
                                                </div>
                                            ))}
                                        </div>
                                    </ScrollArea>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit" onClick={handleCreateEngagement}>Create Engagement</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Engagement Name</TableHead>
                                <TableHead>Clients</TableHead>
                                <TableHead>Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {engagements.map(eng => (
                                <TableRow key={eng.id}>
                                    <TableCell>{eng.name}</TableCell>
                                    <TableCell>{(eng.clientNames || []).join(', ')}</TableCell>
                                    <TableCell>
                                        <Link href={`/engagements/${eng.id}`} passHref>
                                            <Button variant="outline" size="sm">View/Edit</Button>
                                        </Link>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
      </main>
    </div>
  );
}

    
