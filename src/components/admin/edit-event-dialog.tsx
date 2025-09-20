'use client';

import { useEffect, useState, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import type { AppEvent, Admin } from '@/lib/definitions';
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
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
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
  const [date, setDate] = useState<Date | undefined>(event.date ? parseISO(event.date) : undefined);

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

  const [defaultHour, defaultMinute, defaultAmPm] = event.time ? event.time.split(/[\s:]+/) : [];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
       <DialogTrigger asChild disabled={disabled}>
        <button
          className={cn(
            'relative flex w-full cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent',
            disabled && 'cursor-not-allowed opacity-50 hover:bg-transparent'
          )}
          disabled={disabled}
          onClick={(e) => { if (disabled) e.preventDefault(); }}
        >
          <Pencil className="mr-2 h-4 w-4" />
          Edit
        </button>
      </DialogTrigger>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
               <input type="hidden" name="date" value={date ? format(date, "yyyy-MM-dd") : ''} />
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {date ? format(date, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              {state?.errors?.date && <p className="text-xs text-destructive">{state.errors.date}</p>}
            </div>
            <div className="space-y-2">
              <Label>Time</Label>
              <div className="grid grid-cols-3 gap-1">
                <Select name="time_hr" defaultValue={defaultHour}>
                  <SelectTrigger><SelectValue placeholder="HH" /></SelectTrigger>
                  <SelectContent>{Array.from({length: 12}, (_, i) => i + 1).map(h => <SelectItem key={h} value={String(h).padStart(2, '0')}>{String(h).padStart(2, '0')}</SelectItem>)}</SelectContent>
                </Select>
                <Select name="time_min" defaultValue={defaultMinute}>
                   <SelectTrigger><SelectValue placeholder="MM" /></SelectTrigger>
                   <SelectContent>{Array.from({length: 60}, (_, i) => i).map(m => <SelectItem key={m} value={String(m).padStart(2, '0')}>{String(m).padStart(2, '0')}</SelectItem>)}</SelectContent>
                </Select>
                <Select name="time_ampm" defaultValue={defaultAmPm}>
                   <SelectTrigger><SelectValue placeholder="AM/PM" /></SelectTrigger>
                   <SelectContent>
                      <SelectItem value="AM">AM</SelectItem>
                      <SelectItem value="PM">PM</SelectItem>
                   </SelectContent>
                </Select>
              </div>
              {state?.errors?.time && <p className="text-xs text-destructive">{state.errors.time}</p>}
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
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" defaultValue={event.description} />
          </div>
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="registrationStartDate">Reg. Start Date</Label>
                    <Input id="registrationStartDate" name="registrationStartDate" type="text" placeholder="DD/MM/YY" defaultValue={event.registrationStartDate}/>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="registrationStartTime">Reg. Start Time</Label>
                    <Input id="registrationStartTime" name="registrationStartTime" type="text" placeholder="HH.MM AM/PM" defaultValue={event.registrationStartTime}/>
                </div>
            </div>
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="registrationEndDate">Reg. End Date</Label>
                    <Input id="registrationEndDate" name="registrationEndDate" type="text" placeholder="DD/MM/YY" defaultValue={event.registrationEndDate}/>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="registrationEndTime">Reg. End Time</Label>
                    <Input id="registrationEndTime" name="registrationEndTime" type="text" placeholder="HH.MM AM/PM" defaultValue={event.registrationEndTime}/>
                </div>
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
