
'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/app/auth/provider';
import Header from '@/components/dashboard/Header';
import ProgressTracker from '@/components/dashboard/ProgressTracker';
import NextSteps, { type Step } from '@/components/dashboard/NextSteps';
import Timeline, { type Stage } from '@/components/dashboard/Timeline';
import AiSuggestions from '@/components/dashboard/AiSuggestions';
import { LoaderCircle } from 'lucide-react';
import { notFound, useParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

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
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchEngagement = async () => {
    setLoading(true);
    const docRef = doc(db, 'engagements', engagementId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data() as Omit<Engagement, 'id'>;
      // Security check: ensure the logged-in client user is allowed to see this
      if (userProfile?.role === 'client' && !(data.clientIds || []).includes(userProfile.uid)) {
           setEngagement(null);
      } else {
          setEngagement({ 
            id: docSnap.id, 
            nextSteps: [], // default if not present
            ...data 
          });
      }
    } else {
      setEngagement(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!engagementId || !userProfile) return;
    fetchEngagement();
  }, [engagementId, userProfile]);

  const handleAddStage = async (newStage: Omit<Stage, 'id'>) => {
    if (!engagement) return;
    try {
        const updatedTimeline = [...engagement.timeline, { ...newStage, id: Date.now() }];
        const engagementRef = doc(db, 'engagements', engagementId);
        await updateDoc(engagementRef, { timeline: updatedTimeline });
        toast({ title: "Stage added!", description: "The project timeline has been updated." });
        fetchEngagement(); // Refresh data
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
        const firstPendingStage = updatedTimeline.sort((a,b) => a.id - b.id).find(stage => stage.status === 'pending');
        const lastCompletedStage = updatedTimeline.filter(s => s.status === 'completed').sort((a,b) => b.id - a.id)[0];

        let currentStageTitle = engagement.currentStage;
        if (inProgressStage) {
            currentStageTitle = inProgressStage.title;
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
        fetchEngagement(); // Refresh data
    } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "Could not update stage." });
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
        fetchEngagement(); // Refresh data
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
        fetchEngagement(); // Refresh data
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
        fetchEngagement(); // Refresh data
    } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "Could not update step." });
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
            <AiSuggestions />
          </div>
          <div className="lg:col-span-2">
            <Timeline 
                stages={engagement.timeline} 
                editable={isCompanyUser}
                onAddStage={handleAddStage}
                onUpdateStage={handleUpdateStage}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
