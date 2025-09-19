'use client';

import { useState } from 'react';
import { UsersTable } from "@/components/admin/users-table";
import { Button } from "@/components/ui/button";
import { mockEvents, mockUsers } from "@/lib/data";
import { PlusCircle, Upload, Trash2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UploadCsvDialog } from "@/components/admin/upload-csv-dialog";
import { AddUserDialog } from "@/components/admin/add-user-dialog";
import { RemoveEventDialog } from "@/components/admin/remove-event-dialog";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export default function UsersPage() {
  const [selectedEventId, setSelectedEventId] = useState<string | undefined>(mockEvents.length > 0 ? mockEvents[0]?.id : undefined);
  
  const selectedEvent = mockEvents.find(e => e.id === selectedEventId);
  const users = selectedEventId ? mockUsers.filter(u => u.eventId === selectedEventId) : [];

  const handleEventRemoved = () => {
    // After an event is removed, find the first event in the updated list.
    const nextEvent = mockEvents.length > 0 ? mockEvents[0].id : undefined;
    setSelectedEventId(nextEvent);
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-headline">Users &amp; Passes</h2>
          <p className="text-muted-foreground">Manage attendees for your events.</p>
        </div>
        <div className="flex items-center space-x-2">
           <Select value={selectedEventId} onValueChange={setSelectedEventId}>
            <SelectTrigger className="w-[280px]">
              <SelectValue placeholder="Select an event" />
            </SelectTrigger>
            <SelectContent>
               {mockEvents.length === 0 && <SelectItem value="no-events" disabled>No events found</SelectItem>}
              {mockEvents.map(event => (
                <SelectItem key={event.id} value={event.id}>
                  {event.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedEventId && (
             <RemoveEventDialog eventId={selectedEventId} onEventRemoved={handleEventRemoved}>
                <Button variant="destructive" size="icon">
                  <Trash2 className="h-4 w-4" />
                </Button>
            </RemoveEventDialog>
          )}
        </div>
      </div>
      
      {selectedEvent ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>{selectedEvent.name}</CardTitle>
              <CardDescription>
                {users.length} user(s) registered for this event.
              </CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <UploadCsvDialog eventId={selectedEvent.id}>
                <Button variant="outline">
                  <Upload className="mr-2 h-4 w-4" /> Upload CSV
                </Button>
              </UploadCsvDialog>
              <AddUserDialog eventId={selectedEvent.id} defaultLocation={selectedEvent.venue}>
                <Button>
                  <PlusCircle className="mr-2 h-4 w-4" /> Add User
                </Button>
              </AddUserDialog>
            </div>
          </CardHeader>
          <CardContent>
            <UsersTable users={users} />
          </CardContent>
        </Card>
      ) : (
         <div className="flex flex-col items-center justify-center h-48 border border-dashed rounded-lg text-center p-4">
            <p className="text-muted-foreground font-semibold">No event selected or available.</p>
            <p className="text-muted-foreground text-sm">Please create an event from the Events page to begin managing users.</p>
         </div>
      )}

    </div>
  );
}
