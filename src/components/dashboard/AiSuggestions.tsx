"use client";

import { useState, useTransition } from "react";
import { Lightbulb, LoaderCircle, AlertCircle } from "lucide-react";
import { getFlow } from "@genkit-ai/next/client";
import type { ProjectOptimizationSuggestionsInput, ProjectOptimizationSuggestionsOutput } from "@/ai/flows/project-optimization-suggestions";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";

const getProjectOptimizationSuggestions = getFlow<
  ProjectOptimizationSuggestionsInput,
  ProjectOptimizationSuggestionsOutput
>("projectOptimizationSuggestionsFlow");


export default function AiSuggestions() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<ProjectOptimizationSuggestionsOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const projectData = formData.get("projectData") as string;
    const userQuery = formData.get("userQuery") as string;

    if (!projectData || !userQuery) {
      setError("Please fill out both fields to get suggestions.");
      return;
    }

    startTransition(async () => {
      setError(null);
      setResult(null);
      try {
        const response = await getProjectOptimizationSuggestions({ projectData, userQuery });
        setResult(response);
      } catch (e) {
        setError(e instanceof Error ? e.message : "An unknown error occurred.");
      }
    });
  };

  return (
    <Card className="shadow-lg">
      <CardHeader className="flex flex-row items-center gap-3">
        <div className="p-2 bg-accent/20 rounded-full">
            <Lightbulb className="w-6 h-6 text-accent" />
        </div>
        <div>
            <CardTitle className="text-xl font-headline">AI-Powered Suggestions</CardTitle>
            <CardDescription>Get tips to optimize your project.</CardDescription>
        </div>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="projectData">Project Data</Label>
            <Textarea
              id="projectData"
              name="projectData"
              placeholder="e.g., Current status: Stage 2 of 5. Timeline: 2 weeks behind schedule. Key metrics: User engagement is low."
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="userQuery">Your Question</Label>
            <Textarea
              id="userQuery"
              name="userQuery"
              placeholder="e.g., How can we re-engage users and catch up to our original timeline?"
              rows={2}
            />
          </div>
          <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" disabled={isPending}>
            {isPending ? (
              <>
                <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              "Get Suggestions"
            )}
          </Button>
        </CardContent>
      </form>
      
      {(isPending || error || result) && <Separator className="my-4" />}

      <CardContent>
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {result && (
          <div className="space-y-4 text-sm">
            <div>
              <h4 className="font-semibold mb-2 text-primary">Suggestions</h4>
              <p className="whitespace-pre-wrap text-muted-foreground">{result.suggestions}</p>
            </div>
            <div>
              <h4 className="font-semibold mb-2 text-primary">Reasoning</h4>
              <p className="whitespace-pre-wrap text-muted-foreground">{result.reasoning}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
