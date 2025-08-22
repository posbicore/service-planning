
'use client'

import React, { useState } from 'react';
import Header from '@/components/dashboard/Header';
import ProgressTracker from '@/components/dashboard/ProgressTracker';
import NextSteps from '@/components/dashboard/NextSteps';
import Timeline, { type Stage } from '@/components/dashboard/Timeline';
import AiSuggestions from '@/components/dashboard/AiSuggestions';

const initialTimelineData: Stage[] = [
  {
    id: 1,
    title: 'Initial Consultation & Onboarding',
    date: 'Completed on 2024-07-15',
    status: 'completed',
    description: 'We kicked things off by discussing your goals and setting up your project foundations.',
    details: [
      'Project brief confirmed.',
      'Access credentials shared.',
      'Communication channels established.',
    ],
    documents: [
      { name: 'Onboarding_Checklist.pdf', url: '#' },
      { name: 'Project_Brief_v1.pdf', url: '#' },
    ],
  },
  {
    id: 2,
    title: 'Stage 1: Research & Discovery',
    date: 'In progress since 2024-07-16',
    status: 'in-progress',
    description: 'Currently analyzing your requirements and market landscape to inform our strategy.',
    details: [
      'Competitor analysis underway.',
      'User persona development in progress.',
      'Technical feasibility study initiated.',
    ],
  },
  {
    id: 3,
    title: 'Stage 2: Design & Prototyping',
    date: 'Expected to start 2024-08-01',
    status: 'pending',
    description: 'We will translate the research findings into wireframes and interactive prototypes.',
    details: ['Low-fidelity wireframing.', 'High-fidelity UI design.', 'Clickable prototype creation.'],
  },
  {
    id: 4,
    title: 'Stage 3: Development & Implementation',
    date: 'Expected to start 2024-08-15',
    status: 'pending',
    description: 'The phase where designs come to life through code and backend setup.',
    details: ['Frontend development.', 'Backend and database setup.', 'API integrations.'],
  },
    {
    id: 5,
    title: 'Stage 4: Testing & QA',
    date: 'Expected to start 2024-09-10',
    status: 'pending',
    description: 'Rigorous testing to ensure everything works flawlessly before launch.',
    details: ['Functional testing.', 'Performance testing.', 'User acceptance testing.'],
  },
];

export default function CompanyDashboard() {
  const [timelineData, setTimelineData] = useState<Stage[]>(initialTimelineData);

  const completedStages = timelineData.filter(stage => stage.status === 'completed').length;
  const totalStages = timelineData.length;
  const progress = totalStages > 0 ? (completedStages / totalStages) * 100 : 0;
  
  const currentStage = timelineData.find(stage => stage.status === 'in-progress');

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-1 flex flex-col gap-8">
            <ProgressTracker progress={progress} currentStage={currentStage?.title} />
            <NextSteps editable={true} />
            <AiSuggestions />
          </div>
          <div className="lg:col-span-2">
            <Timeline stages={timelineData} editable={true} />
          </div>
        </div>
      </main>
    </div>
  );
}
