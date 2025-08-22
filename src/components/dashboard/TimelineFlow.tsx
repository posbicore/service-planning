
'use client'

import { CheckCircle2, CircleDashed, Clock, ChevronRight } from 'lucide-react';
import { type Stage } from './Timeline';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface TimelineFlowProps {
    stages: Stage[];
}

const statusIcons = {
    completed: <CheckCircle2 className="h-5 w-5 text-white" />,
    'in-progress': <CircleDashed className="h-5 w-5 animate-spin-slow text-white" />,
    pending: <Clock className="h-5 w-5 text-white" />,
};

const statusColors = {
    completed: 'bg-green-500',
    'in-progress': 'bg-accent',
    pending: 'bg-muted-foreground',
};

const getStatusRingColor = (status: Stage['status']) => {
    switch (status) {
        case 'completed': return 'ring-green-500';
        case 'in-progress': return 'ring-accent';
        default: return 'ring-border';
    }
}

export default function TimelineFlow({ stages }: TimelineFlowProps) {
    if (!stages || stages.length === 0) {
        return null;
    }
    
    const sortedStages = [...stages].sort((a,b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

    return (
        <Card>
            <CardHeader>
                <CardTitle>Timeline Overview</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex items-center overflow-x-auto pb-4">
                    {sortedStages.map((stage, index) => (
                        <div key={stage.id} className="flex items-center flex-shrink-0">
                            <div className="flex flex-col items-center">
                                <div className={`flex h-10 w-10 items-center justify-center rounded-full ${statusColors[stage.status]} ring-2 ring-offset-2 ring-offset-background ${getStatusRingColor(stage.status)}`}>
                                    {statusIcons[stage.status]}
                                </div>
                                <p className="mt-2 text-sm font-medium text-center w-32 truncate">{stage.title}</p>
                            </div>

                            {index < stages.length - 1 && (
                                <ChevronRight className="h-8 w-8 text-muted-foreground mx-4" />
                            )}
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}

    