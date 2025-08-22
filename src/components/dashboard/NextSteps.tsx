
'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ClipboardList, PlusCircle, Trash2 } from "lucide-react";
import { useState } from "react";

const initialNextSteps = [
    { id: "step1", label: "Review the 'Research & Discovery' findings document.", checked: false },
    { id: "step2", label: "Provide feedback on the initial user personas.", checked: false },
    { id: "step3", label: "Schedule a 30-min call for the design kickoff meeting.", checked: true },
];

interface NextStepsProps {
  editable?: boolean;
}

export default function NextSteps({ editable = false }: NextStepsProps) {
  const [steps, setSteps] = useState(initialNextSteps);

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
            <Button variant="outline" size="sm">
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Step
            </Button>
        )}
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
          {steps.map((step) => (
            <li key={step.id} className="flex items-start gap-3 group">
              <Checkbox id={step.id} className="mt-1" defaultChecked={step.checked} disabled={!editable} />
              <Label htmlFor={step.id} className={`text-sm ${step.checked ? 'line-through text-muted-foreground' : ''}`}>
                {step.label}
              </Label>
              {editable && (
                <Button variant="ghost" size="icon" className="h-6 w-6 ml-auto opacity-0 group-hover:opacity-100">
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
