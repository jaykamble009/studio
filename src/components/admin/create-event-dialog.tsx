'use client';

import { useEffect, useState, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createEventAction } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Admin } from '@/lib/definitions';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Saving...
        </>
      ) : (
        'Save Event'
      )}
    </Button>
  );
}

export function CreateEventDialog({ children, currentAdmin, disabled }: { children: React.ReactNode, currentAdmin: Admin, disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const [state, formAction] = useActionState(createEventAction, null);

  useEffect(() => {
    if (state?.message) {
        if(state.success) {
            toast({
                title: "Success",
                description: state.message,
            });
            setOpen(false);
        } else {
             toast({
                variant: "destructive",
                title: "Error",
                description: state.message,
            });
        }
    }
  }, [state, toast]);

  const handleOpenChange = (isOpen: boolean) => {
    if (disabled) return;
    setOpen(isOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild disabled={disabled}>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Event</DialogTitle>
          <DialogDescription>
            Fill in the details for your new event. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="creatorId" value={currentAdmin.id} />
          
          <div className="space-y-2">
            <Label htmlFor="name">Event Name</Label>
            <Input id="name" name="name" required />
            {state?.errors?.name && <p className="text-xs text-destructive">{state.errors.name}</p>}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" />
          </div>
          
           <div className="space-y-2">
            <Label htmlFor="registrationStatus">Registration Status</Label>
            <Select name="registrationStatus" defaultValue="Open">
                <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="Open">Open</SelectItem>
                    <SelectItem value="Closed">Closed</SelectItem>
                </SelectContent>
            </Select>
           </div>
            {currentAdmin?.role === 'SuperAdmin' && (
             <div className='space-y-4 pt-4 border-t'>
                 <h3 className="text-sm font-medium text-muted-foreground">Assign Event Admin (Optional)</h3>
                <div className="space-y-2">
                    <Label htmlFor="newAdminName">Admin Name</Label>
                    <Input id="newAdminName" name="newAdminName" placeholder="e.g. John Doe" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="newAdminId">Admin Login ID</Label>
                    <Input id="newAdminId" name="newAdminId" placeholder="e.g. johndoe" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="newAdminPassword">Admin Password</Label>
                    <Input id="newAdminPassword" name="newAdminPassword" type="password" />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="newAdminPhone">Admin Contact</Label>
                    <Input id="newAdminPhone" name="newAdminPhone" type="tel" />
                </div>
             </div>
           )}

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <SubmitButton />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
