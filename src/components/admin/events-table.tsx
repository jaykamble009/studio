'use client';

import type { AppEvent } from '@/lib/definitions';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Trash } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { RemoveEventDialog } from './remove-event-dialog';
import { EditEventDialog } from './edit-event-dialog';
import { format, isPast, parse, isValid } from 'date-fns';
import { cn } from '@/lib/utils';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';
import { useToast } from '@/hooks/use-toast';
import { updateEventStatusAction } from '@/lib/actions';

// Helper to parse DD/MM/YY or YYYY-MM-DD
function parseFlexibleDate(dateString: string): Date {
  if (!dateString) return new Date(); // Should not happen with valid data

  // Try parsing 'yyyy-MM-dd' (ISO format from file) first
  let date = parse(dateString, 'yyyy-MM-dd', new Date());
  if (isValid(date)) {
    // Adjust for timezone offset to prevent date from appearing as the previous day
    return new Date(date.valueOf() + date.getTimezoneOffset() * 60 * 1000);
  }

  // Fallback to 'd/M/yy'
  date = parse(dateString, 'd/M/yy', new Date());
  if (isValid(date)) {
    return date;
  }

  // Fallback for other native Date parsing
  date = new Date(dateString);
  if(isValid(date)) {
      return new Date(date.valueOf() + date.getTimezoneOffset() * 60 * 1000);
  }

  console.error("Could not parse date in EventsTable:", dateString);
  return new Date(); // Return a default date to avoid crashing
}


export function EventsTable({ events, currentAdminId }: { events: AppEvent[], currentAdminId?: string | null }) {
  const { toast } = useToast();

  const handleEventRemoved = () => {
    // This function can be expanded if client-side state updates are needed post-removal.
    // For now, revalidation from the server action handles the refresh.
    console.log("Event removed, UI should update via revalidation.");
  };

  const handleStatusChange = async (eventId: string, newStatus: boolean) => {
    const status = newStatus ? 'Open' : 'Closed';
    const result = await updateEventStatusAction(eventId, status);
    if(result.success) {
      toast({
        title: 'Success',
        description: result.message
      });
    } else {
       toast({
        variant: 'destructive',
        title: 'Error',
        description: result.message
      });
    }
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Event Name</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Event Status</TableHead>
            <TableHead>Registration</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
           {events.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="h-24 text-center">
                No events found.
              </TableCell>
            </TableRow>
          )}
          {events.map((event) => {
            const eventDate = parseFlexibleDate(event.date);
            const eventIsInPast = isPast(eventDate);
            const canEdit = event.adminId === currentAdminId && !eventIsInPast;
            
            return (
              <TableRow key={event.id}>
                <TableCell className="font-medium">{event.name}</TableCell>
                <TableCell>{format(eventDate, 'dd/MM/yy')}</TableCell>
                <TableCell>
                  <span className={cn('px-2 py-1 text-xs font-semibold rounded-full', eventIsInPast ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800')}>
                    {eventIsInPast ? 'Past' : 'Upcoming'}
                  </span>
                </TableCell>
                <TableCell>
                  <div className='flex items-center gap-2'>
                    <Switch 
                      id={`status-${event.id}`}
                      checked={event.registrationStatus === 'Open'}
                      onCheckedChange={(checked) => handleStatusChange(event.id, checked)}
                      disabled={!canEdit}
                      aria-label="Toggle registration status"
                    />
                     <Label htmlFor={`status-${event.id}`} className={cn(event.registrationStatus === 'Open' ? 'text-green-600' : 'text-red-600', 'font-medium')}>
                       {event.registrationStatus}
                    </Label>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                       <EditEventDialog event={event} disabled={!canEdit}>
                         {/* The button is now inside the EditEventDialog */}
                       </EditEventDialog>
                      <DropdownMenuSeparator />
                      <RemoveEventDialog eventId={event.id} onEventRemoved={handleEventRemoved}>
                         <div className='relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm text-destructive outline-none transition-colors hover:bg-accent hover:text-destructive-foreground'>
                           <Trash className="mr-2 h-4 w-4" />
                           Remove
                        </div>
                      </RemoveEventDialog>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
