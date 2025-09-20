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

export function AddUserDialog({ children, eventId, defaultLocation }: { children: React.ReactNode, eventId: string, defaultLocation?: string }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const [state, formAction] = useActionState(addUserAction, null);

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
            Fill in the user's details. A Unique ID will be generated automatically.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="eventId" value={eventId} />
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input id="name" name="name" required/>
            {state?.errors?.name && <p className="text-xs text-destructive">{state.errors.name}</p>}
          </div>
           <div className="space-y-2">
            <Label htmlFor="standard">Standard (Year)</Label>
            <Input id="standard" name="standard" required/>
            {state?.errors?.standard && <p className="text-xs text-destructive">{state.errors.standard}</p>}
          </div>
           <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input id="location" name="location" defaultValue={defaultLocation} />
            {state?.errors?.location && <p className="text-xs text-destructive">{state.errors.location}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="phoneNumber">Contact Number</Label>
            <Input id="phoneNumber" name="phoneNumber" type="tel" />
             {state?.errors?.phoneNumber && <p className="text-xs text-destructive">{state.errors.phoneNumber}</p>}
          </div>
           <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required/>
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
