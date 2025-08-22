import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Target } from "lucide-react";

interface ProgressTrackerProps {
    progress: number;
    currentStage?: string;
}

export default function ProgressTracker({ progress, currentStage = "Not Started" }: ProgressTrackerProps) {
  return (
    <Card className="shadow-lg">
      <CardHeader className="flex flex-row items-center gap-3">
        <div className="p-2 bg-primary/20 rounded-full">
            <Target className="w-6 h-6 text-primary" />
        </div>
        <div>
            <CardTitle className="text-xl font-headline">Project Progress</CardTitle>
            <CardDescription>Your service journey overview.</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-between items-baseline">
            <span className="text-sm text-muted-foreground">Current Stage: <span className="font-semibold text-primary">{currentStage}</span></span>
            <span className="text-2xl font-bold text-primary font-headline">{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-3" />
      </CardContent>
    </Card>
  );
}
