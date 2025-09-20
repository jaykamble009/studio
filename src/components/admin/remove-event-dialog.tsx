
'use client';
import { useActionState, useEffect, useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { removeEventAction } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Trash } from 'lucide-react';

export function RemoveEventDialog({ eventId, children, onEventRemoved }: { eventId: string, children: React.ReactNode, onEventRemoved: () => void }) {
  const [open, setOpen] = useState(false);
  const [state, formAction] = useActionState(removeEventAction, null);
  const { toast } = useToast();

  useEffect(() => {
    if(state?.message) {
      if(state.success) {
        toast({
          title: "Success",
          description: state.message,
        });
        onEventRemoved();
        setOpen(false);
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: state.message,
        });
      }
    }
  }, [state, toast, onEventRemoved]);

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        {children}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently remove the deadline and all students associated with it.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <form action={formAction}>
            <input type="hidden" name="eventId" value={eventId} />
            <AlertDialogAction asChild>
                <Button type="submit" variant="destructive">
                    <Trash className="mr-2 h-4 w-4" />
                    Yes, remove deadline
                </Button>
            </AlertDialogAction>
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
