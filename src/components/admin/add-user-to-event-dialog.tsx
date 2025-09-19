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
import { addUserAction } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { mockEvents } from '@/lib/data';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Adding...
        </>
      ) : (
        'Add User'
      )}
    </Button>
  );
}

export function AddUserToEventDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const [state, formAction] = useActionState(addUserAction, null);
  const [selectedEventId, setSelectedEventId] = useState<string | undefined>(mockEvents[0]?.id);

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

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New User</DialogTitle>
          <DialogDescription>
            Fill in the student's details and select an event. A Unique ID will be generated if not provided.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          {selectedEventId && <input type="hidden" name="eventId" value={selectedEventId} />}
          <div className="space-y-2">
            <Label htmlFor="eventId-dialog">Event</Label>
             <Select name="eventId" value={selectedEventId} onValueChange={setSelectedEventId} required>
                <SelectTrigger id="eventId-dialog">
                    <SelectValue placeholder="Select an event" />
                </SelectTrigger>
                <SelectContent>
                    {mockEvents.map(event => (
                    <SelectItem key={event.id} value={event.id}>
                        {event.name}
                    </SelectItem>
                    ))}
                </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="name-dialog">Full Name</Label>
            <Input id="name-dialog" name="name" required/>
            {state?.errors?.name && <p className="text-xs text-destructive">{state.errors.name}</p>}
          </div>
           <div className="space-y-2">
            <Label htmlFor="rollNo-dialog">Unique ID (Optional)</Label>
            <Input id="rollNo-dialog" name="rollNo" />
            {state?.errors?.rollNo && <p className="text-xs text-destructive">{state.errors.rollNo}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="class-dialog">Class</Label>
            <Input id="class-dialog" name="class" />
            {state?.errors?.class && <p className="text-xs text-destructive">{state.errors.class}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="phoneNumber-dialog">Contact Number</Label>
            <Input id="phoneNumber-dialog" name="phoneNumber" type="tel" />
             {state?.errors?.phoneNumber && <p className="text-xs text-destructive">{state.errors.phoneNumber}</p>}
          </div>
           <div className="space-y-2">
            <Label htmlFor="email-dialog">Email</Label>
            <Input id="email-dialog" name="email" type="email" />
             {state?.errors?.email && <p className="text-xs text-destructive">{state.errors.email}</p>}
          </div>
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
