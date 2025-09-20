'use client';

import { useEffect, useState, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import type { AppEvent } from '@/lib/definitions';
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
import { updateEventAction } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Pencil } from 'lucide-react';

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
        'Save Changes'
      )}
    </Button>
  );
}

export function EditEventDialog({ event, children, disabled }: { event: AppEvent, children: React.ReactNode, disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const [state, formAction] = useActionState(updateEventAction, null);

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
      <DialogTrigger asChild disabled={disabled}>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Event</DialogTitle>
          <DialogDescription>
            Make changes to your event. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="eventId" value={event.id} />
          <div className="space-y-2">
            <Label htmlFor="name">Event Name</Label>
            <Input id="name" name="name" defaultValue={event.name} required />
            {state?.errors?.name && <p className="text-xs text-destructive">{state.errors.name}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input id="date" name="date" type="text" placeholder="DD/MM/YY" defaultValue={event.date} required />
              {state?.errors?.date && <p className="text-xs text-destructive">{state.errors.date}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="time">Time</Label>
              <Input id="time" name="time" type="text" placeholder="HH.MM AM/PM" defaultValue={event.time} required />
              {state?.errors?.time && <p className="text-xs text-destructive">{state.errors.time}</p>}
            </div>
          </div>
           <div className="space-y-2">
            <Label>Registration Start</Label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Input id="registrationStartDate" name="registrationStartDate" type="text" placeholder="DD/MM/YY" defaultValue={event.registrationStartDate} />
                {state?.errors?.registrationStartDate && <p className="text-xs text-destructive">{state.errors.registrationStartDate}</p>}
              </div>
              <div>
                <Input id="registrationStartTime" name="registrationStartTime" type="text" placeholder="HH.MM AM/PM" defaultValue={event.registrationStartTime} />
                {state?.errors?.registrationStartTime && <p className="text-xs text-destructive">{state.errors.registrationStartTime}</p>}
              </div>
            </div>
          </div>
           <div className="space-y-2">
            <Label>Registration End</Label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Input id="registrationEndDate" name="registrationEndDate" type="text" placeholder="DD/MM/YY" defaultValue={event.registrationEndDate} />
                {state?.errors?.registrationEndDate && <p className="text-xs text-destructive">{state.errors.registrationEndDate}</p>}
              </div>
              <div>
                <Input id="registrationEndTime" name="registrationEndTime" type="text" placeholder="HH.MM AM/PM" defaultValue={event.registrationEndTime} />
                {state?.errors?.registrationEndTime && <p className="text-xs text-destructive">{state.errors.registrationEndTime}</p>}
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="venue">Venue</Label>
            <Input id="venue" name="venue" defaultValue={event.venue} required />
            {state?.errors?.venue && <p className="text-xs text-destructive">{state.errors.venue}</p>}
          </div>
           <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input id="address" name="address" defaultValue={event.address} required />
            {state?.errors?.address && <p className="text-xs text-destructive">{state.errors.address}</p>}
          </div>
           <div className="space-y-2">
            <Label htmlFor="contactInfo">Contact Info</Label>
            <Input id="contactInfo" name="contactInfo" defaultValue={event.contactInfo} required />
            {state?.errors?.contactInfo && <p className="text-xs text-destructive">{state.errors.contactInfo}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" defaultValue={event.description} />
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
