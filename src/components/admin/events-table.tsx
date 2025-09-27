'use client';

import type { AppEvent, Admin } from '@/lib/definitions';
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
import { cn } from '@/lib/utils';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';
import { useToast } from '@/hooks/use-toast';
import { updateEventStatusAction } from '@/lib/actions';
import { Badge } from '../ui/badge';

export function EventsTable({ events, currentAdmin }: { events: AppEvent[], currentAdmin?: Admin | null }) {
  const { toast } = useToast();

  const handleEventRemoved = () => {
    console.log("Event removed, UI should update via revalidation.");
  };
  
  const isAdmin = currentAdmin?.role === 'Admin';

  const handleStatusChange = async (eventId: string, newStatus: boolean) => {
    if (!isAdmin) return;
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
            <TableHead>Type</TableHead>
            <TableHead>Registration</TableHead>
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
            
            return (
              <TableRow key={event.id}>
                <TableCell className="font-medium">{event.name}</TableCell>
                <TableCell>
                  <Badge variant={event.eventType === 'Paid' ? 'destructive' : 'secondary'}>
                    {event.eventType === 'Paid' ? `Paid (₹${event.eventFee})` : 'Free'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className='flex items-center gap-2'>
                    <Switch 
                      id={`status-${event.id}`}
                      checked={event.registrationStatus === 'Open'}
                      onCheckedChange={(checked) => handleStatusChange(event.id, checked)}
                      disabled={!isAdmin}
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
                       <EditEventDialog event={event} disabled={!isAdmin}>
                         {/* The button is now inside the EditEventDialog */}
                       </EditEventDialog>
                      <DropdownMenuSeparator />
                      <RemoveEventDialog eventId={event.id} onEventRemoved={handleEventRemoved}>
                         <div className={cn(
                             'relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm text-destructive outline-none transition-colors hover:bg-accent hover:text-destructive-foreground',
                             !isAdmin && 'cursor-not-allowed text-muted-foreground hover:bg-transparent hover:text-muted-foreground'
                         )}>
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
