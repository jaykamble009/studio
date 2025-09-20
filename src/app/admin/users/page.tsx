'use client';

import { useEffect, useState } from 'react';
import { UsersTable } from "@/components/admin/users-table";
import { Button } from "@/components/ui/button";
import { getEvents, getUsers } from "@/lib/data";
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
import { AppEvent, User } from '@/lib/definitions';

export default function UsersPage() {
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string | undefined>();
  
  useEffect(() => {
    getEvents().then(eventsData => {
      setEvents(eventsData);
      if (eventsData.length > 0 && !selectedEventId) {
        setSelectedEventId(eventsData[0].id);
      }
    });
    getUsers().then(setAllUsers);
  }, [selectedEventId]);

  useEffect(() => {
    const filteredUsers = selectedEventId ? allUsers.filter(u => u.eventId === selectedEventId) : [];
    setUsers(filteredUsers);
  }, [selectedEventId, allUsers]);

  const selectedEvent = events.find(e => e.id === selectedEventId);

  const handleEventRemoved = () => {
    getEvents().then(eventsData => {
      setEvents(eventsData);
      const nextEvent = eventsData.length > 0 ? eventsData[0].id : undefined;
      setSelectedEventId(nextEvent);
    });
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-headline">Students</h2>
          <p className="text-muted-foreground">Manage students for your deadlines.</p>
        </div>
        <div className="flex items-center space-x-2">
           <Select value={selectedEventId} onValueChange={setSelectedEventId}>
            <SelectTrigger className="w-[280px]">
              <SelectValue placeholder="Select a deadline" />
            </SelectTrigger>
            <SelectContent>
               {events.length === 0 && <SelectItem value="no-events" disabled>No deadlines found</SelectItem>}
              {events.map(event => (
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
                {users.length} student(s) assigned to this deadline.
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
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Student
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
            <p className="text-muted-foreground font-semibold">No deadline selected or available.</p>
            <p className="text-muted-foreground text-sm">Please create a deadline from the Deadlines page to begin managing students.</p>
         </div>
      )}

    </div>
  );
}
