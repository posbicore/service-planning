
'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import { type Stage } from './Timeline';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';

interface TimelineGanttChartProps {
    stages: Stage[];
}

const statusColors = {
  completed: 'hsl(var(--chart-2))',
  'in-progress': 'hsl(var(--chart-1))',
  pending: 'hsl(var(--muted-foreground))',
  'waiting-for-client-feedback': 'hsl(var(--destructive))',
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    if (data.startDate && data.endDate) {
        const startDate = format(new Date(data.startDate), "MMM d, yyyy");
        const endDate = format(new Date(data.endDate), "MMM d, yyyy");
        return (
          <div className="bg-background border border-border p-3 rounded-lg shadow-lg">
            <p className="font-bold text-foreground">{label}</p>
            <p className="text-sm text-muted-foreground">Start: {startDate}</p>
            <p className="text-sm text-muted-foreground">End: {endDate}</p>
            <p className="text-sm text-muted-foreground capitalize">Status: {data.status}</p>
          </div>
        );
    }
  }
  return null;
};

export default function TimelineGanttChart({ stages }: TimelineGanttChartProps) {
    const validStages = (stages || []).map(stage => ({
        ...stage,
        // Prioritize actual dates, fall back to expected dates
        startDate: stage.actualStartDate || stage.expectedStartDate,
        endDate: stage.actualEndDate || stage.expectedEndDate,
    })).filter(stage => 
        stage.startDate && 
        stage.endDate && 
        !isNaN(new Date(stage.startDate).getTime()) && 
        !isNaN(new Date(stage.endDate).getTime())
    );

    if (validStages.length === 0) {
        return (
             <Card>
                <CardHeader>
                    <CardTitle>Timeline Overview</CardTitle>
                    <CardDescription>A Gantt chart showing the project schedule.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className='flex items-center justify-center h-48'>
                        <p className='text-muted-foreground'>No timeline stages with valid dates have been added yet.</p>
                    </div>
                </CardContent>
            </Card>
        )
    }
    
    const sortedStages = [...validStages].sort((a,b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
    
    const projectStart = Math.min(...sortedStages.map(s => new Date(s.startDate).getTime()));
    const projectEnd = Math.max(...sortedStages.map(s => new Date(s.endDate).getTime()));
    
    const dataForChart = sortedStages.map(stage => {
        const start = new Date(stage.startDate).getTime();
        const end = new Date(stage.endDate).getTime();
        return {
            title: stage.title,
            // 'offset' is the invisible bar pushing the visible one
            offset: start - projectStart,
            // 'duration' is the visible bar
            duration: end > start ? end - start : 1, // ensure duration is at least 1ms to be visible
            // Keep original dates for tooltip
            startDate: stage.startDate,
            endDate: stage.endDate,
            status: stage.status,
            fill: statusColors[stage.status] || statusColors.pending
        }
    });

    const todayOffset = new Date().getTime() - projectStart;
    const isTodayVisible = todayOffset > 0 && todayOffset < (projectEnd - projectStart);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Timeline Overview</CardTitle>
                <CardDescription>A Gantt chart showing the project schedule.</CardDescription>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={validStages.length * 50 + 50}>
                    <BarChart
                        data={dataForChart}
                        layout="vertical"
                        margin={{ top: 5, right: 30, left: 30, bottom: 5 }}
                        barCategoryGap="30%"
                    >
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                        <XAxis 
                            type="number" 
                            domain={[0, projectEnd - projectStart]}
                            tickFormatter={(ms) => format(new Date(projectStart + ms), 'MMM dd')}
                            tickCount={8}
                        />
                        <YAxis 
                            dataKey="title" 
                            type="category" 
                            width={120} 
                            tick={{fontSize: 12}} 
                            axisLine={false} 
                            tickLine={false} 
                        />
                        <Tooltip content={<CustomTooltip />} cursor={{fill: 'hsl(var(--muted))'}} />
                        {isTodayVisible && <ReferenceLine x={todayOffset} stroke="red" strokeDasharray="3 3" label={{ value: 'Today', position: 'top', fill: 'red', fontSize: 12 }} />}
                        <Bar dataKey="offset" stackId="a" fillOpacity={0} isAnimationActive={false} />
                        <Bar dataKey="duration" stackId="a" isAnimationActive={false} >
                            {dataForChart.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    )
}
