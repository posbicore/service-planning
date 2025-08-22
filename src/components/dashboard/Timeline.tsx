
import { CheckCircle2, CircleDashed, Clock, Download, Edit, PlusCircle, Trash2, CalendarIcon, AlertCircle } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';


export type Stage = {
  id: number;
  title: string;
  startDate: string;
  expectedDate: string;
  status: 'completed' | 'in-progress' | 'pending' | 'waiting-for-client-feedback';
  description: string;
  details: string[];
  documents?: { name: string; url: string }[];
};

interface TimelineProps {
  stages: Stage[];
  editable?: boolean;
  onAddStage: (newStage: Omit<Stage, 'id'>) => void;
  onUpdateStage: (updatedStage: Stage) => void;
}

const statusIcons = {
  completed: <CheckCircle2 className="h-full w-full" />,
  'in-progress': <CircleDashed className="h-full w-full animate-spin-slow" />,
  pending: <Clock className="h-full w-full" />,
  'waiting-for-client-feedback': <AlertCircle className="h-full w-full" />,
};

const statusColors = {
  completed: 'bg-green-500',
  'in-progress': 'bg-accent',
  pending: 'bg-muted-foreground',
  'waiting-for-client-feedback': 'bg-red-500',
};

export default function Timeline({ stages, editable = false, onAddStage, onUpdateStage }: TimelineProps) {
  const [isAddOpen, setAddOpen] = useState(false);
  const [isEditOpen, setEditOpen] = useState(false);
  const [newStage, setNewStage] = useState<Omit<Stage, 'id' | 'details' | 'documents'>>({
    title: '',
    description: '',
    startDate: '',
    expectedDate: '',
    status: 'pending' as Stage['status'],
  });
  const [editingStage, setEditingStage] = useState<Stage | null>(null);

  const handleAdd = () => {
    if (newStage.title && newStage.description) {
      onAddStage({ ...newStage, details: [], documents: [] });
      setNewStage({ title: '', description: '', startDate: '', expectedDate: '', status: 'pending' });
      setAddOpen(false);
    }
  };

  const handleEditClick = (stage: Stage) => {
    setEditingStage({ ...stage });
    setEditOpen(true);
  };

  const handleUpdate = () => {
    if (editingStage) {
      onUpdateStage(editingStage);
      setEditingStage(null);
      setEditOpen(false);
    }
  };
  
  const handleDetailChange = (index: number, value: string) => {
    if(editingStage) {
      const newDetails = [...editingStage.details];
      newDetails[index] = value;
      setEditingStage({...editingStage, details: newDetails});
    }
  };

  const handleAddDetail = () => {
    if(editingStage) {
      setEditingStage({...editingStage, details: [...editingStage.details, '']});
    }
  }

  const handleRemoveDetail = (index: number) => {
     if(editingStage) {
      const newDetails = editingStage.details.filter((_, i) => i !== index);
      setEditingStage({...editingStage, details: newDetails});
    }
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return "Pending";
    try {
        return format(new Date(dateString), "PPP");
    } catch {
        return dateString;
    }
  }


  return (
    <Card className="shadow-lg">
        <CardHeader className="flex flex-row justify-between items-start">
            <div>
                <CardTitle className="text-2xl font-headline">Project Timeline</CardTitle>
                <CardDescription>Key milestones and progress for your service.</CardDescription>
            </div>
            {editable && (
                <Dialog open={isAddOpen} onOpenChange={setAddOpen}>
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
                                <Label htmlFor="start-date" className="text-right">Start Date</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant={"outline"} className={cn("col-span-3 justify-start text-left font-normal", !newStage.startDate && "text-muted-foreground")}>
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {newStage.startDate ? format(newStage.startDate, "PPP") : <span>Pick a date</span>}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar mode="single" selected={newStage.startDate ? new Date(newStage.startDate) : undefined} onSelect={(date) => setNewStage({...newStage, startDate: date?.toISOString() ?? ''})} initialFocus />
                                    </PopoverContent>
                                </Popover>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="expected-date" className="text-right">Expected Date</Label>
                                 <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant={"outline"} className={cn("col-span-3 justify-start text-left font-normal", !newStage.expectedDate && "text-muted-foreground")}>
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {newStage.expectedDate ? format(newStage.expectedDate, "PPP") : <span>Pick a date</span>}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar mode="single" selected={newStage.expectedDate ? new Date(newStage.expectedDate) : undefined} onSelect={(date) => setNewStage({...newStage, expectedDate: date?.toISOString() ?? ''})} initialFocus />
                                    </PopoverContent>
                                </Popover>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="status" className="text-right">Status</Label>
                                <Select onValueChange={(value: Stage['status']) => setNewStage({...newStage, status: value})} defaultValue={newStage.status}>
                                    <SelectTrigger className='col-span-3'>
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="in-progress">In Progress</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="waiting-for-client-feedback">Waiting for Client Feedback</SelectItem>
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
                
                {stages.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()).map((stage) => (
                    <div key={stage.id} className="relative mb-8 last:mb-0">
                        <div className="absolute left-0 top-1 flex items-center">
                            <div className={`flex h-6 w-6 items-center justify-center rounded-full text-primary-foreground ${statusColors[stage.status]}`}>
                                <div className="w-4 h-4">{statusIcons[stage.status]}</div>
                            </div>
                            <span className="ml-4 font-semibold text-primary">{stage.title}</span>
                        </div>

                        <div className="pl-12 pt-8">
                             <p className="text-sm text-muted-foreground mb-4">
                                {formatDate(stage.startDate)} - {formatDate(stage.expectedDate)}
                            </p>
                            
                            <Accordion type="single" collapsible className="w-full">
                                <AccordionItem value={`item-${stage.id}`} className="border-none">
                                    <div className="bg-card rounded-lg border p-4">
                                        <div className="flex justify-between items-start">
                                            <p className="text-sm text-muted-foreground max-w-prose">{stage.description}</p>
                                            <div className="flex items-center">
                                                {editable && (
                                                <Button variant="ghost" size="icon" className="h-8 w-8 mr-1" onClick={() => handleEditClick(stage)}>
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
            {/* Edit Dialog */}
            <Dialog open={isEditOpen} onOpenChange={setEditOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Edit Stage: {editingStage?.title}</DialogTitle>
                    </DialogHeader>
                    {editingStage && (
                        <div className="grid gap-4 py-4">
                             <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="edit-title" className="text-right">Title</Label>
                                <Input id="edit-title" value={editingStage.title} onChange={e => setEditingStage({...editingStage, title: e.target.value})} className="col-span-3" />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="edit-desc" className="text-right">Description</Label>
                                <Textarea id="edit-desc" value={editingStage.description} onChange={e => setEditingStage({...editingStage, description: e.target.value})} className="col-span-3" />
                            </div>
                             <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="edit-start-date" className="text-right">Start Date</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant={"outline"} className={cn("col-span-3 justify-start text-left font-normal", !editingStage.startDate && "text-muted-foreground")}>
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {editingStage.startDate ? format(editingStage.startDate, "PPP") : <span>Pick a date</span>}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar mode="single" selected={new Date(editingStage.startDate)} onSelect={(date) => setEditingStage({...editingStage, startDate: date?.toISOString() ?? ''})} initialFocus />
                                    </PopoverContent>
                                </Popover>
                            </div>
                             <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="edit-expected-date" className="text-right">Expected Date</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant={"outline"} className={cn("col-span-3 justify-start text-left font-normal", !editingStage.expectedDate && "text-muted-foreground")}>
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {editingStage.expectedDate ? format(editingStage.expectedDate, "PPP") : <span>Pick a date</span>}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar mode="single" selected={new Date(editingStage.expectedDate)} onSelect={(date) => setEditingStage({...editingStage, expectedDate: date?.toISOString() ?? ''})} initialFocus />
                                    </PopoverContent>
                                </Popover>
                            </div>
                             <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="edit-status" className="text-right">Status</Label>
                                <Select onValueChange={(value: Stage['status']) => setEditingStage({...editingStage, status: value})} value={editingStage.status}>
                                    <SelectTrigger className='col-span-3'>
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="in-progress">In Progress</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="waiting-for-client-feedback">Waiting for Client Feedback</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-4 items-start gap-4">
                                <Label className="text-right pt-2">Details</Label>
                                <div className="col-span-3 space-y-2">
                                    {editingStage.details.map((detail, index) => (
                                        <div key={index} className="flex items-center gap-2">
                                            <Input value={detail} onChange={(e) => handleDetailChange(index, e.target.value)} />
                                            <Button variant="outline" size="icon" onClick={() => handleRemoveDetail(index)}><Trash2 className='h-4 w-4'/></Button>
                                        </div>
                                    ))}
                                    <Button variant="outline" size="sm" onClick={handleAddDetail}><PlusCircle className="mr-2 h-4 w-4"/> Add Detail</Button>
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button onClick={() => setEditOpen(false)} variant="outline">Cancel</Button>
                        <Button onClick={handleUpdate}>Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </CardContent>
    </Card>
  );
}

    