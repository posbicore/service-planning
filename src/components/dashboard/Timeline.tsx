
import { CheckCircle2, CircleDashed, Clock, Download, Edit, PlusCircle, Trash2, CalendarIcon, AlertCircle } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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
  expectedStartDate: string;
  expectedEndDate: string;
  actualStartDate?: string;
  actualEndDate?: string;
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
  onDeleteStage: (stageId: number) => void;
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

export default function Timeline({ stages, editable = false, onAddStage, onUpdateStage, onDeleteStage }: TimelineProps) {
  const [isAddOpen, setAddOpen] = useState(false);
  const [isEditOpen, setEditOpen] = useState(false);
  const [newStage, setNewStage] = useState<Omit<Stage, 'id' | 'details' | 'documents' | 'actualStartDate' | 'actualEndDate'>>({
    title: '',
    description: '',
    expectedStartDate: '',
    expectedEndDate: '',
    status: 'pending' as Stage['status'],
  });
  const [editingStage, setEditingStage] = useState<Stage | null>(null);

  const handleAdd = () => {
    if (newStage.title && newStage.description) {
      onAddStage({ ...newStage, details: [], documents: [] });
      setNewStage({ title: '', description: '', expectedStartDate: '', expectedEndDate: '', status: 'pending' });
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

  const formatDate = (dateString: string | undefined) => {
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
                                <Label htmlFor="expected-start-date" className="text-right">Expected Start</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant={"outline"} className={cn("col-span-3 justify-start text-left font-normal", !newStage.expectedStartDate && "text-muted-foreground")}>
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {newStage.expectedStartDate ? format(newStage.expectedStartDate, "PPP") : <span>Pick a date</span>}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar mode="single" selected={newStage.expectedStartDate ? new Date(newStage.expectedStartDate) : undefined} onSelect={(date) => setNewStage({...newStage, expectedStartDate: date?.toISOString() ?? ''})} initialFocus />
                                    </PopoverContent>
                                </Popover>
                            </div>
                             <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="expected-end-date" className="text-right">Expected End</Label>
                                 <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant={"outline"} className={cn("col-span-3 justify-start text-left font-normal", !newStage.expectedEndDate && "text-muted-foreground")}>
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {newStage.expectedEndDate ? format(newStage.expectedEndDate, "PPP") : <span>Pick a date</span>}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar mode="single" selected={newStage.expectedEndDate ? new Date(newStage.expectedEndDate) : undefined} onSelect={(date) => setNewStage({...newStage, expectedEndDate: date?.toISOString() ?? ''})} initialFocus />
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
                
                {stages.sort((a, b) => new Date(a.expectedStartDate).getTime() - new Date(b.expectedStartDate).getTime()).map((stage) => (
                    <div key={stage.id} className="relative mb-8 last:mb-0">
                        <div className="absolute left-0 top-1 flex items-center">
                            <div className={`flex h-6 w-6 items-center justify-center rounded-full text-primary-foreground ${statusColors[stage.status]}`}>
                                <div className="w-4 h-4">{statusIcons[stage.status]}</div>
                            </div>
                            <span className="ml-4 font-semibold text-primary">{stage.title}</span>
                        </div>

                        <div className="pl-12 pt-8">
                             <div className="text-sm text-muted-foreground mb-4 space-y-1">
                                <p><b>Expected:</b> {formatDate(stage.expectedStartDate)} - {formatDate(stage.expectedEndDate)}</p>
                                <p><b>Actual:</b> {formatDate(stage.actualStartDate)} - {formatDate(stage.actualEndDate)}</p>
                            </div>
                            
                            <Accordion type="single" collapsible className="w-full">
                                <AccordionItem value={`item-${stage.id}`} className="border-none">
                                    <div className="bg-card rounded-lg border p-4">
                                        <div className="flex justify-between items-start">
                                            <p className="text-sm text-muted-foreground max-w-prose">{stage.description}</p>
                                            <div className="flex items-center">
                                                {editable && (
                                                    <>
                                                        <AlertDialog>
                                                            <AlertDialogTrigger asChild>
                                                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                                                                    <Trash2 className="h-4 w-4" />
                                                                </Button>
                                                            </AlertDialogTrigger>
                                                            <AlertDialogContent>
                                                                <AlertDialogHeader>
                                                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                                    <AlertDialogDescription>
                                                                        This action cannot be undone. This will permanently delete the stage titled "{stage.title}".
                                                                    </AlertDialogDescription>
                                                                </AlertDialogHeader>
                                                                <AlertDialogFooter>
                                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                    <AlertDialogAction onClick={() => onDeleteStage(stage.id)}>
                                                                        Delete
                                                                    </AlertDialogAction>
                                                                </AlertDialogFooter>
                                                            </AlertDialogContent>
                                                        </AlertDialog>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEditClick(stage)}>
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                    </>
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
                                <Label htmlFor="edit-expected-start-date" className="text-right">Expected Start</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant={"outline"} className={cn("col-span-3 justify-start text-left font-normal", !editingStage.expectedStartDate && "text-muted-foreground")}>
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {editingStage.expectedStartDate ? format(editingStage.expectedStartDate, "PPP") : <span>Pick a date</span>}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar mode="single" selected={new Date(editingStage.expectedStartDate)} onSelect={(date) => setEditingStage({...editingStage, expectedStartDate: date?.toISOString() ?? ''})} initialFocus />
                                    </PopoverContent>
                                </Popover>
                            </div>
                             <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="edit-expected-end-date" className="text-right">Expected End</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant={"outline"} className={cn("col-span-3 justify-start text-left font-normal", !editingStage.expectedEndDate && "text-muted-foreground")}>
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {editingStage.expectedEndDate ? format(editingStage.expectedEndDate, "PPP") : <span>Pick a date</span>}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar mode="single" selected={new Date(editingStage.expectedEndDate)} onSelect={(date) => setEditingStage({...editingStage, expectedEndDate: date?.toISOString() ?? ''})} initialFocus />
                                    </PopoverContent>
                                </Popover>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="edit-actual-start-date" className="text-right">Actual Start</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant={"outline"} className={cn("col-span-3 justify-start text-left font-normal", !editingStage.actualStartDate && "text-muted-foreground")}>
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {editingStage.actualStartDate ? format(editingStage.actualStartDate, "PPP") : <span>Pick a date</span>}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar mode="single" selected={editingStage.actualStartDate ? new Date(editingStage.actualStartDate) : undefined} onSelect={(date) => setEditingStage({...editingStage, actualStartDate: date?.toISOString() ?? ''})} initialFocus />
                                    </PopoverContent>
                                </Popover>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="edit-actual-end-date" className="text-right">Actual End</Label>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant={"outline"} className={cn("col-span-3 justify-start text-left font-normal", !editingStage.actualEndDate && "text-muted-foreground")}>
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {editingStage.actualEndDate ? format(editingStage.actualEndDate, "PPP") : <span>Pick a date</span>}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar mode="single" selected={editingStage.actualEndDate ? new Date(editingStage.actualEndDate) : undefined} onSelect={(date) => setEditingStage({...editingStage, actualEndDate: date?.toISOString() ?? ''})} initialFocus />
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
