
'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import { type Stage } from './Timeline';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { format, isValid } from 'date-fns';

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
    const { expectedStart, expectedEnd, actualStart, actualEnd, status } = data;

    return (
        <div className="bg-background border border-border p-3 rounded-lg shadow-lg text-sm">
            <p className="font-bold text-foreground mb-2">{label}</p>
            {expectedStart && expectedEnd && (
                 <div className='mb-2'>
                    <p className="font-semibold text-muted-foreground">Expected</p>
                    <p className="text-muted-foreground">Start: {format(new Date(expectedStart), "MMM d, yyyy")}</p>
                    <p className="text-muted-foreground">End: {format(new Date(expectedEnd), "MMM d, yyyy")}</p>
                 </div>
            )}
            {actualStart && actualEnd && (
                 <div>
                    <p className="font-semibold text-foreground">Actual</p>
                    <p className="text-foreground">Start: {format(new Date(actualStart), "MMM d, yyyy")}</p>
                    <p className="text-foreground">End: {format(new Date(actualEnd), "MMM d, yyyy")}</p>
                 </div>
            )}
             <p className="text-sm text-muted-foreground capitalize mt-2">Status: {status}</p>
        </div>
    );
  }
  return null;
};


export default function TimelineGanttChart({ stages }: TimelineGanttChartProps) {
    const validStages = (stages || [])
        .map(stage => ({
            ...stage,
            expectedStartDate: stage.expectedStartDate && isValid(new Date(stage.expectedStartDate)) ? new Date(stage.expectedStartDate).getTime() : null,
            expectedEndDate: stage.expectedEndDate && isValid(new Date(stage.expectedEndDate)) ? new Date(stage.expectedEndDate).getTime() : null,
            actualStartDate: stage.actualStartDate && isValid(new Date(stage.actualStartDate)) ? new Date(stage.actualStartDate).getTime() : null,
            actualEndDate: stage.actualEndDate && isValid(new Date(stage.actualEndDate)) ? new Date(stage.actualEndDate).getTime() : null,
        }))
        .filter(stage => stage.expectedStartDate && stage.expectedEndDate);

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
    
    const sortedStages = [...validStages].sort((a,b) => a.expectedStartDate! - b.expectedStartDate!);
    
    const allDates = sortedStages.flatMap(s => [s.expectedStartDate, s.expectedEndDate, s.actualStartDate, s.actualEndDate]).filter(d => d !== null) as number[];
    const projectStart = Math.min(...allDates);
    const projectEnd = Math.max(...allDates);

    const dataForChart = sortedStages.map(stage => {
        const expectedStartOffset = stage.expectedStartDate! - projectStart;
        const expectedDuration = stage.expectedEndDate! - stage.expectedStartDate!;
        
        const actualStartOffset = stage.actualStartDate ? stage.actualStartDate - projectStart : null;
        const actualDuration = (stage.actualStartDate && stage.actualEndDate) ? stage.actualEndDate - stage.actualStartDate : null;

        return {
            title: stage.title,
            expectedStartOffset,
            expectedDuration: expectedDuration > 0 ? expectedDuration : 1,
            actualStartOffset,
            actualDuration: actualDuration && actualDuration > 0 ? actualDuration : (actualDuration === 0 ? 1 : null),
            expectedStart: stage.expectedStartDate,
            expectedEnd: stage.expectedEndDate,
            actualStart: stage.actualStartDate,
            actualEnd: stage.actualEndDate,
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
                        {isTodayVisible && <ReferenceLine x={todayOffset} stroke="hsl(var(--destructive))" strokeDasharray="3 3" label={{ value: 'Today', position: 'top', fill: 'hsl(var(--destructive))', fontSize: 12 }} />}
                        
                        {/* Invisible bar for total range to keep Y-axis consistent */}
                        <Bar dataKey="expectedStartOffset" stackId="a" fillOpacity={0} isAnimationActive={false} />

                        {/* Expected date range bar */}
                        <Bar dataKey="expectedDuration" stackId="a" isAnimationActive={false}>
                            {dataForChart.map((entry, index) => (
                                <Cell key={`cell-expected-${index}`} fill={entry.fill} opacity={0.3} />
                            ))}
                        </Bar>

                        {/* This invisible bar is to push the actual bar to the right place */}
                        <Bar dataKey="actualStartOffset" stackId="b" fillOpacity={0} isAnimationActive={false} />

                        {/* Actual date range bar */}
                        <Bar dataKey="actualDuration" stackId="b" isAnimationActive={false}>
                            {dataForChart.map((entry, index) => (
                                <Cell key={`cell-actual-${index}`} fill={entry.fill} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
                 <div className="flex justify-center items-center gap-6 mt-4 text-xs">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-sm bg-muted-foreground opacity-30" />
                        <span>Expected Timeline</span>
                    </div>
                     <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-sm bg-muted-foreground" />
                        <span>Actual Timeline</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
