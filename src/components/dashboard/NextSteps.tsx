import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ClipboardList } from "lucide-react";

const nextSteps = [
    { id: "step1", label: "Review the 'Research & Discovery' findings document.", checked: false },
    { id: "step2", label: "Provide feedback on the initial user personas.", checked: false },
    { id: "step3", label: "Schedule a 30-min call for the design kickoff meeting.", checked: true },
];

export default function NextSteps() {
  return (
    <Card className="shadow-lg">
      <CardHeader  className="flex flex-row items-center gap-3">
        <div className="p-2 bg-primary/20 rounded-full">
            <ClipboardList className="w-6 h-6 text-primary" />
        </div>
        <div>
            <CardTitle className="text-xl font-headline">Your Next Steps</CardTitle>
            <CardDescription>Actions required to keep the project moving.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
          {nextSteps.map((step) => (
            <li key={step.id} className="flex items-start gap-3">
              <Checkbox id={step.id} className="mt-1" defaultChecked={step.checked} />
              <Label htmlFor={step.id} className={`text-sm ${step.checked ? 'line-through text-muted-foreground' : ''}`}>
                {step.label}
              </Label>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
