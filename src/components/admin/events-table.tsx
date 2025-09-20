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
import { MoreHorizontal, Trash, Pencil } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { RemoveEventDialog } from './remove-event-dialog';
import { EditEventDialog } from './edit-event-dialog';
import { format, isBefore, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';

export function EventsTable({ events }: { events: AppEvent[] }) {

  const handleEventRemoved = () => {
    // In a real app, you would likely re-fetch data or use a more robust state management.
    // For this mock data setup, we can't directly revalidate from the client,
    // but the action itself handles revalidation which should trigger a data refresh.
    // This function can be used for client-side state updates if needed.
    console.log("Deadline removed, UI should update.");
  };


  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Deadline Name</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
           {events.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="h-24 text-center">
                No deadlines found.
              </TableCell>
            </TableRow>
          )}
          {events.map((event) => {
            const eventDate = parseISO(event.date);
            const isEventInPast = isBefore(eventDate, new Date());
            
            return (
              <TableRow key={event.id}>
                <TableCell className="font-medium">{event.name}</TableCell>
                <TableCell>{format(eventDate, 'PPP')}</TableCell>
                <TableCell>
                  <span className={cn('px-2 py-1 text-xs font-semibold rounded-full', isEventInPast ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800')}>
                    {isEventInPast ? 'Past' : 'Upcoming'}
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
                       <EditEventDialog event={event}>
                          <div className={cn(
                           'relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent',
                           isEventInPast && 'opacity-50 cursor-not-allowed hover:bg-transparent'
                           )}
                           onClick={(e) => isEventInPast && e.preventDefault()}
                           >
                           <Pencil className="mr-2 h-4 w-4" />
                           Edit
                         </div>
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
