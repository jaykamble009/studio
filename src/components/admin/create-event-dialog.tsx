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
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Admin } from '@/lib/definitions';
import { Separator } from '../ui/separator';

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

export function CreateEventDialog({ children, currentAdmin }: { children: React.ReactNode, currentAdmin: Admin }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const [state, formAction] = useActionState(createEventAction, null);
  const [date, setDate] = useState<Date | undefined>();

  useEffect(() => {
    if (state?.message) {
        if(state.event) {
            toast({
                title: "Success",
                description: state.message,
            });
            setOpen(false);
            setDate(undefined);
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
      <DialogContent className="sm:max-w-md md:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create New Event</DialogTitle>
          <DialogDescription>
            Fill in the details for your new event. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="creatorId" value={currentAdmin.id} />
          
          {currentAdmin.role === 'SuperAdmin' && (
             <>
                <Separator />
                 <div className='space-y-2'>
                    <h3 className="text-sm font-medium text-muted-foreground">Assign New Event Admin</h3>
                     <div className="space-y-2">
                        <Label htmlFor="adminName">Admin Name</Label>
                        <Input id="adminName" name="adminName" required />
                        {state?.errors?.adminName && <p className="text-xs text-destructive">{state.errors.adminName}</p>}
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="adminId">Admin Login ID</Label>
                        <Input id="adminId" name="adminId" required />
                        {state?.errors?.adminId && <p className="text-xs text-destructive">{state.errors.adminId}</p>}
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="adminPassword">Admin Password</Label>
                        <Input id="adminPassword" name="adminPassword" type="password" required />
                        {state?.errors?.adminPassword && <p className="text-xs text-destructive">{state.errors.adminPassword}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="adminPhoneNumber">Admin Contact (10 digits)</Label>
                        <Input id="adminPhoneNumber" name="adminPhoneNumber" type="tel" maxLength={10} pattern="\d{10}" required onChange={(e) => { e.target.value = e.target.value.replace(/[^0-9]/g, ''); }}/>
                        {state?.errors?.adminPhoneNumber && <p className="text-xs text-destructive">{state.errors.adminPhoneNumber}</p>}
                    </div>
                 </div>
                <Separator />
             </>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">Event Name</Label>
            <Input id="name" name="name" required />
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
                <Select name="time_hr">
                  <SelectTrigger><SelectValue placeholder="HH" /></SelectTrigger>
                  <SelectContent>{Array.from({length: 12}, (_, i) => i + 1).map(h => <SelectItem key={h} value={String(h).padStart(2, '0')}>{String(h).padStart(2, '0')}</SelectItem>)}</SelectContent>
                </Select>
                <Select name="time_min">
                   <SelectTrigger><SelectValue placeholder="MM" /></SelectTrigger>
                   <SelectContent>{Array.from({length: 60}, (_, i) => i).map(m => <SelectItem key={m} value={String(m).padStart(2, '0')}>{String(m).padStart(2, '0')}</SelectItem>)}</SelectContent>
                </Select>
                <Select name="time_ampm">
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
            <Input id="venue" name="venue" required />
            {state?.errors?.venue && <p className="text-xs text-destructive">{state.errors.venue}</p>}
          </div>
           <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input id="address" name="address" required />
            {state?.errors?.address && <p className="text-xs text-destructive">{state.errors.address}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" />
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
