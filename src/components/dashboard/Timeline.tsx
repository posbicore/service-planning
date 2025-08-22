import { CheckCircle2, CircleDashed, Clock, FileText, Download, Edit, PlusCircle } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export type Stage = {
  id: number;
  title: string;
  date: string;
  status: 'completed' | 'in-progress' | 'pending';
  description: string;
  details: string[];
  documents?: { name: string; url: string }[];
};

interface TimelineProps {
  stages: Stage[];
  editable?: boolean;
}

const statusIcons = {
  completed: <CheckCircle2 className="h-full w-full" />,
  'in-progress': <CircleDashed className="h-full w-full animate-spin-slow" />,
  pending: <Clock className="h-full w-full" />,
};

const statusColors = {
  completed: 'bg-green-500',
  'in-progress': 'bg-accent',
  pending: 'bg-muted-foreground',
};

const statusBadgeVariant = {
    completed: 'secondary',
    'in-progress': 'default',
    pending: 'outline',
} as const;


export default function Timeline({ stages, editable = false }: TimelineProps) {
  return (
    <Card className="shadow-lg">
        <CardHeader className="flex flex-row justify-between items-start">
            <div>
                <CardTitle className="text-2xl font-headline">Project Timeline</CardTitle>
                <CardDescription>Key milestones and progress for your service.</CardDescription>
            </div>
            {editable && (
                <Button variant="outline" size="sm">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Stage
                </Button>
            )}
        </CardHeader>
        <CardContent>
            <div className="relative pl-6">
                {/* Vertical line */}
                <div className="absolute left-9 top-0 h-full w-0.5 bg-border -translate-x-1/2"></div>
                
                {stages.map((stage, index) => (
                    <div key={stage.id} className="relative mb-8 last:mb-0">
                        <div className="absolute left-0 top-1 flex items-center">
                            <div className={`flex h-6 w-6 items-center justify-center rounded-full text-primary-foreground ${statusColors[stage.status]}`}>
                                <div className="w-4 h-4">{statusIcons[stage.status]}</div>
                            </div>
                            <span className="ml-4 font-semibold text-primary">{stage.title}</span>
                        </div>

                        <div className="pl-12 pt-8">
                            <p className="text-sm text-muted-foreground mb-4">{stage.date}</p>
                            
                            <Accordion type="single" collapsible className="w-full">
                                <AccordionItem value={`item-${stage.id}`} className="border-none">
                                    <div className="bg-card rounded-lg border p-4">
                                        <div className="flex justify-between items-start">
                                            <p className="text-sm text-muted-foreground max-w-prose">{stage.description}</p>
                                            <div className="flex items-center">
                                                {editable && (
                                                <Button variant="ghost" size="icon" className="h-8 w-8 mr-1">
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                )}
                                                <AccordionTrigger className="p-2 hover:bg-muted rounded-md [&[data-state=open]>svg]:text-accent" />
                                            </div>
                                        </div>
                                        <AccordionContent className="pt-4">
                                            <ul className="list-disc list-inside space-y-2 text-sm text-foreground mb-4">
                                                {stage.details.map((detail, i) => <li key={i}>{detail}</li>)}
                                            </ul>
                                            {stage.documents && stage.documents.length > 0 && (
                                                <div>
                                                    <h4 className="font-semibold mb-2">Relevant Documents</h4>
                                                    <div className="flex flex-wrap gap-2">
                                                        {stage.documents.map((doc, i) => (
                                                            <Button key={i} variant="outline" size="sm" asChild>
                                                                <a href={doc.url}>
                                                                    <Download className="mr-2 h-3 w-3" />
                                                                    {doc.name}
                                                                </a>
                                                            </Button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </AccordionContent>
                                    </div>
                                </AccordionItem>
                            </Accordion>
                        </div>
                    </div>
                ))}
            </div>
        </CardContent>
    </Card>
  );
}
