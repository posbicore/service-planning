
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Edit } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from '@/components/ui/badge';

export interface Client {
  uid: string;
  displayName: string;
  email: string;
  approved: boolean;
}

interface ManageClientsProps {
  allClients: Client[];
  assignedClientIds: string[];
  onUpdateClients: (newClientIds: string[]) => void;
}

export default function ManageClients({ allClients, assignedClientIds, onUpdateClients }: ManageClientsProps) {
  const [open, setOpen] = useState(false);
  const [selectedClientIds, setSelectedClientIds] = useState<string[]>(assignedClientIds || []);

  const assignedClients = allClients.filter(client => (assignedClientIds || []).includes(client.uid));

  const handleClientSelection = (clientId: string, checked: boolean) => {
    setSelectedClientIds(prev => {
        if (checked) {
            return [...prev, clientId];
        } else {
            return prev.filter(id => id !== clientId);
        }
    });
  }

  const handleSave = () => {
    onUpdateClients(selectedClientIds);
    setOpen(false);
  }

  const onOpenChange = (isOpen: boolean) => {
    if (isOpen) {
        // Reset selections to current state when opening dialog
        setSelectedClientIds(assignedClientIds || []);
    }
    setOpen(isOpen);
  }

  return (
    <Card className="shadow-lg">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/20 rounded-full">
                <Users className="w-6 h-6 text-primary" />
            </div>
            <div>
                <CardTitle className="text-xl font-headline">Assigned Clients</CardTitle>
                <CardDescription>Clients with access to this dashboard.</CardDescription>
            </div>
        </div>
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Clients
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Manage Assigned Clients</DialogTitle>
                    <DialogDescription>Select the clients who should have access to this engagement.</DialogDescription>
                </DialogHeader>
                <ScrollArea className="h-60 w-full rounded-md border p-4">
                    <div className="space-y-4">
                        {allClients.filter(c => c.approved).map(client => (
                            <div key={client.uid} className="flex items-center space-x-3">
                                <Checkbox 
                                    id={`client-manage-${client.uid}`} 
                                    onCheckedChange={(checked) => handleClientSelection(client.uid, !!checked)}
                                    checked={selectedClientIds.includes(client.uid)}
                                />
                                <Label htmlFor={`client-manage-${client.uid}`} className="font-normal w-full flex justify-between items-center">
                                    <div>
                                        <p>{client.displayName}</p>
                                        <p className="text-xs text-muted-foreground">{client.email}</p>
                                    </div>
                                </Label>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={handleSave}>Save Changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
            {assignedClients.map(client => (
                <Badge key={client.uid} variant="secondary">{client.displayName}</Badge>
            ))}
            {assignedClients.length === 0 && <p className="text-sm text-muted-foreground">No clients assigned.</p>}
        </div>
      </CardContent>
    </Card>
  );
}
