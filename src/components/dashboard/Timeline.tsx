
import { CheckCircle2, CircleDashed, Clock, Download, Edit, PlusCircle } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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
  onAddStage: (newStage: Omit<Stage, 'id'>) => void;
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

export default function Timeline({ stages, editable = false, onAddStage }: TimelineProps) {
  const [open, setOpen] = useState(false);
  const [newStage, setNewStage] = useState({
    title: '',
    description: '',
    date: 'Pending',
    status: 'pending' as Stage['status'],
  });

  const handleAdd = () => {
    if (newStage.title && newStage.description) {
      onAddStage({ ...newStage, details: [], documents: [] });
      setNewStage({ title: '', description: '', date: 'Pending', status: 'pending' });
      setOpen(false);
    }
  };

  return (
    <Card className="shadow-lg">
        <CardHeader className="flex flex-row justify-between items-start">
            <div>
                <CardTitle className="text-2xl font-headline">Project Timeline</CardTitle>
                <CardDescription>Key milestones and progress for your service.</CardDescription>
            </div>
            {editable && (
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add Stage
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add New Timeline Stage</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="title" className="text-right">Title</Label>
                                <Input id="title" value={newStage.title} onChange={e => setNewStage({...newStage, title: e.target.value})} className="col-span-3" />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="description" className="text-right">Description</Label>
                                <Textarea id="description" value={newStage.description} onChange={e => setNewStage({...newStage, description: e.target.value})} className="col-span-3" />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="status" className="text-right">Status</Label>
                                <Select onValueChange={(value: Stage['status']) => setNewStage({...newStage, status: value})} value={newStage.status}>
                                    <SelectTrigger className='col-span-3'>
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="in-progress">In Progress</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button onClick={handleAdd}>Add Stage</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
        </CardHeader>
        <CardContent>
            <div className="relative pl-6">
                {/* Vertical line */}
                <div className="absolute left-9 top-0 h-full w-0.5 bg-border -translate-x-1/2"></div>
                
                {stages.map((stage) => (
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
