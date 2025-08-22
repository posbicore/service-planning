
'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/app/auth/provider';
import Header from '@/components/dashboard/Header';
import ProgressTracker from '@/components/dashboard/ProgressTracker';
import NextSteps, { type Step } from '@/components/dashboard/NextSteps';
import Timeline, { type Stage } from '@/components/dashboard/Timeline';
import TimelineGanttChart from '@/components/dashboard/TimelineGanttChart';
import { LoaderCircle } from 'lucide-react';
import { useParams, notFound } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import ManageClients, { type Client } from '@/components/dashboard/ManageClients';

interface Engagement {
  id: string;
  name: string;
  clientIds: string[];
  timeline: Stage[];
  progress: number;
  currentStage: string;
  nextSteps: Step[];
}

export default function EngagementPage() {
  const params = useParams();
  const engagementId = params.engagementId as string;
  const { userProfile } = useAuth();
  const [engagement, setEngagement] = useState<Engagement | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchEngagementAndClients = async () => {
    if (!engagementId || !userProfile) {
        setLoading(false);
        return;
    }
    setLoading(true);
    try {
        // Fetch Engagement
        const docRef = doc(db, 'engagements', engagementId);
        const docSnap = await getDoc(docRef);

        let engagementData: Engagement | null = null;
        if (docSnap.exists()) {
            const data = docSnap.data() as Omit<Engagement, 'id'>;
            // Security check: ensure the logged-in client user is allowed to see this
            if (userProfile?.role === 'client' && !(data.clientIds || []).includes(userProfile.uid)) {
                // This client is not part of the engagement.
            } else {
                engagementData = { 
                    id: docSnap.id, 
                    nextSteps: data.nextSteps || [],
                    clientIds: data.clientIds || [],
                    ...data 
                };
            }
        }
        setEngagement(engagementData);

        // If service user, fetch all clients for management purposes
        if (userProfile?.role === 'service' && engagementData) {
            const clientsQuery = query(collection(db, 'users'), where('role', '==', 'client'));
            const clientsSnapshot = await getDocs(clientsQuery);
            const clientsData = clientsSnapshot.docs.map(doc => ({ ...doc.data(), uid: doc.id } as Client));
            setClients(clientsData);
        }

    } catch (error) {
        console.error("Error fetching data:", error);
        toast({ variant: "destructive", title: "Error", description: "Failed to fetch project data." });
        setEngagement(null);
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchEngagementAndClients();
  }, [engagementId, userProfile]);

  const handleAddStage = async (newStage: Omit<Stage, 'id'>) => {
    if (!engagement) return;
    try {
        const updatedTimeline = [...engagement.timeline, { ...newStage, id: Date.now() }];
        const engagementRef = doc(db, 'engagements', engagementId);
        await updateDoc(engagementRef, { timeline: updatedTimeline });
        toast({ title: "Stage added!", description: "The project timeline has been updated." });
        fetchEngagementAndClients(); // Refresh data
    } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "Could not add stage." });
        console.error(error);
    }
  };

  const handleUpdateStage = async (updatedStage: Stage) => {
    if (!engagement) return;
    try {
        const updatedTimeline = engagement.timeline.map(stage => 
            stage.id === updatedStage.id ? updatedStage : stage
        );

        const completedStages = updatedTimeline.filter(stage => stage.status === 'completed').length;
        const totalStages = updatedTimeline.length;
        const progress = totalStages > 0 ? (completedStages / totalStages) * 100 : 0;
        
        const inProgressStage = updatedTimeline.find(stage => stage.status === 'in-progress');
        const waitingStage = updatedTimeline.find(stage => stage.status === 'waiting-for-client-feedback');
        const firstPendingStage = updatedTimeline.sort((a,b) => new Date(a.expectedStartDate).getTime() - new Date(b.expectedStartDate).getTime()).find(stage => stage.status === 'pending');
        const lastCompletedStage = updatedTimeline.filter(s => s.status === 'completed').sort((a,b) => new Date(b.expectedStartDate).getTime() - new Date(a.expectedStartDate).getTime())[0];

        let currentStageTitle = engagement.currentStage;
        if (inProgressStage) {
            currentStageTitle = inProgressStage.title;
        } else if (waitingStage) {
            currentStageTitle = waitingStage.title;
        } else if (firstPendingStage) {
            currentStageTitle = firstPendingStage.title;
        } else if (lastCompletedStage) {
            currentStageTitle = lastCompletedStage.title;
        }


        const engagementRef = doc(db, 'engagements', engagementId);
        await updateDoc(engagementRef, { 
            timeline: updatedTimeline,
            progress: Math.round(progress),
            currentStage: currentStageTitle
        });

        toast({ title: "Stage updated!", description: "The project timeline has been updated." });
        fetchEngagementAndClients(); // Refresh data
    } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "Could not update stage." });
        console.error(error);
    }
  };

   const handleDeleteStage = async (stageId: number) => {
    if (!engagement) return;
    try {
      const updatedTimeline = engagement.timeline.filter(stage => stage.id !== stageId);
      const engagementRef = doc(db, 'engagements', engagementId);
      await updateDoc(engagementRef, { timeline: updatedTimeline });
      toast({ title: "Stage deleted!", description: "The project timeline has been updated." });
      fetchEngagementAndClients(); // Refresh data
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Could not delete stage." });
      console.error(error);
    }
  };

  const handleAddStep = async (newStep: Omit<Step, 'id' | 'checked'>) => {
    if (!engagement) return;
    try {
        const updatedSteps = [...(engagement.nextSteps || []), { ...newStep, id: `step-${Date.now()}`, checked: false }];
        const engagementRef = doc(db, 'engagements', engagementId);
        await updateDoc(engagementRef, { nextSteps: updatedSteps });
        toast({ title: "Next step added!" });
        fetchEngagementAndClients(); // Refresh data
    } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "Could not add step." });
        console.error(error);
    }
  };

  const handleDeleteStep = async (stepId: string) => {
    if (!engagement) return;
    try {
        const updatedSteps = engagement.nextSteps.filter(step => step.id !== stepId);
        const engagementRef = doc(db, 'engagements', engagementId);
        await updateDoc(engagementRef, { nextSteps: updatedSteps });
        toast({ title: "Step removed!" });
        fetchEngagementAndClients(); // Refresh data
    } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "Could not remove step." });
        console.error(error);
    }
  }

  const handleStepCheck = async (stepId: string, checked: boolean) => {
    if (!engagement) return;
    try {
        const updatedSteps = engagement.nextSteps.map(step => 
            step.id === stepId ? { ...step, checked } : step
        );
        const engagementRef = doc(db, 'engagements', engagementId);
        await updateDoc(engagementRef, { nextSteps: updatedSteps });
        toast({ title: "Step updated!" });
        fetchEngagementAndClients(); // Refresh data
    } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "Could not update step." });
        console.error(error);
    }
  };

  const handleUpdateClients = async (newClientIds: string[]) => {
      if (!engagement) return;
      try {
        const engagementRef = doc(db, 'engagements', engagementId);
        await updateDoc(engagementRef, { clientIds: newClientIds });
        toast({ title: "Clients updated!" });
        fetchEngagementAndClients();
      } catch (error) {
          toast({ variant: "destructive", title: "Error", description: "Could not update clients." });
          console.error(error);
      }
  };


  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoaderCircle className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!engagement) {
    return notFound();
  }

  const isCompanyUser = userProfile?.role === 'service';

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8">
        <div className="mb-6">
            <h1 className="text-3xl font-bold">{engagement.name}</h1>
        </div>
        <div className="mb-8">
            <TimelineGanttChart stages={engagement.timeline} />
        </div>
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-1 flex flex-col gap-8">
            <ProgressTracker progress={engagement.progress} currentStage={engagement.currentStage} />
            <NextSteps 
              steps={engagement.nextSteps || []}
              editable={isCompanyUser}
              onAddStep={handleAddStep}
              onDeleteStep={handleDeleteStep}
              onStepCheck={handleStepCheck}
            />
            {isCompanyUser && (
                <ManageClients
                    allClients={clients}
                    assignedClientIds={engagement.clientIds || []}
                    onUpdateClients={handleUpdateClients}
                />
            )}
          </div>
          <div className="lg:col-span-2">
            <Timeline 
                stages={engagement.timeline} 
                editable={isCompanyUser}
                onAddStage={handleAddStage}
                onUpdateStage={handleUpdateStage}
                onDeleteStage={handleDeleteStage}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
