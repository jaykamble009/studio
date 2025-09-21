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
import { format, isPast } from 'date-fns';
import { cn } from '@/lib/utils';

// Helper to parse DD/MM/YY or YYYY-MM-DD
function parseFlexibleDate(dateString: string): Date {
  if (dateString.includes('/')) {
    const [day, month, year] = dateString.split('/').map(Number);
    const fullYear = year < 100 ? 2000 + year : year;
    // Month is 0-indexed in JS Date
    return new Date(fullYear, month - 1, day);
  }
  // This handles YYYY-MM-DD and other standard formats
  return new Date(dateString);
}


export function EventsTable({ events }: { events: AppEvent[] }) {

  const handleEventRemoved = () => {
    // This function can be expanded if client-side state updates are needed post-removal.
    // For now, revalidation from the server action handles the refresh.
    console.log("Event removed, UI should update via revalidation.");
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Event Name</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
           {events.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="h-24 text-center">
                No events found.
              </TableCell>
            </TableRow>
          )}
          {events.map((event) => {
            const eventDate = parseFlexibleDate(event.date);
            const eventIsInPast = isPast(eventDate);
            
            return (
              <TableRow key={event.id}>
                <TableCell className="font-medium">{event.name}</TableCell>
                <TableCell>{format(eventDate, 'dd/MM/yy')}</TableCell>
                <TableCell>
                  <span className={cn('px-2 py-1 text-xs font-semibold rounded-full', eventIsInPast ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800')}>
                    {eventIsInPast ? 'Past' : 'Upcoming'}
                  </span>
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
                       <EditEventDialog event={event} disabled={eventIsInPast}>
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
