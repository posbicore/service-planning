
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ServiceViewIcon } from '@/components/icons';
import { Clock } from 'lucide-react';

export default function PendingApprovalPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
           <div className="flex justify-center items-center gap-3 mb-4">
                <ServiceViewIcon className="h-10 w-10 text-primary" />
                <CardTitle className="text-3xl font-bold">ServiceView</CardTitle>
            </div>
          <CardDescription className="flex items-center justify-center gap-2 text-lg">
            <Clock className="w-5 h-5 text-muted-foreground" />
            <span>Account Pending Approval</span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Your account has been created successfully. An administrator will review your request and approve your account shortly. Please check back later.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
