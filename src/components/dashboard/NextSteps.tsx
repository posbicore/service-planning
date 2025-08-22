
'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ClipboardList, PlusCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export type Step = {
    id: string;
    label: string;
    checked: boolean;
};

interface NextStepsProps {
  steps: Step[];
  editable?: boolean;
  onAddStep: (newStep: { label: string }) => void;
  onDeleteStep: (stepId: string) => void;
  onStepCheck: (stepId: string, checked: boolean) => void;
}

export default function NextSteps({ steps, editable = false, onAddStep, onDeleteStep, onStepCheck }: NextStepsProps) {
  const [open, setOpen] = useState(false);
  const [newStepLabel, setNewStepLabel] = useState("");

  const handleAdd = () => {
    if (newStepLabel.trim()) {
        onAddStep({ label: newStepLabel });
        setNewStepLabel("");
        setOpen(false);
    }
  }

  return (
    <Card className="shadow-lg">
      <CardHeader  className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/20 rounded-full">
                <ClipboardList className="w-6 h-6 text-primary" />
            </div>
            <div>
                <CardTitle className="text-xl font-headline">Your Next Steps</CardTitle>
                <CardDescription>Actions required to keep the project moving.</CardDescription>
            </div>
        </div>
        {editable && (
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add Step
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add a new step</DialogTitle>
                        <DialogDescription>Enter the label for the new action item.</DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <Label htmlFor="step-label">Step Label</Label>
                        <Input id="step-label" value={newStepLabel} onChange={(e) => setNewStepLabel(e.target.value)} />
                    </div>
                    <DialogFooter>
                        <Button onClick={handleAdd}>Add Step</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        )}
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
          {steps.map((step) => (
            <li key={step.id} className="flex items-start gap-3 group">
              <Checkbox 
                id={step.id} 
                className="mt-1" 
                checked={step.checked} 
                onCheckedChange={(checked) => onStepCheck(step.id, !!checked)}
                disabled={!editable} 
              />
              <Label htmlFor={step.id} className={`text-sm ${step.checked ? 'line-through text-muted-foreground' : ''}`}>
                {step.label}
              </Label>
              {editable && (
                <Button variant="ghost" size="icon" className="h-6 w-6 ml-auto opacity-0 group-hover:opacity-100" onClick={() => onDeleteStep(step.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              )}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
