'use client';

import { EventsTable } from "@/components/admin/events-table";
import { CreateEventDialog } from "@/components/admin/create-event-dialog";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { getEvents } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AppEvent } from "@/lib/definitions";
import { useEffect, useState } from "react";

export default function EventsPage() {
  const [events, setEvents] = useState<AppEvent[]>([]);
  useEffect(() => {
    getEvents().then(setEvents);
  }, []);


  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
            <h2 className="text-3xl font-bold tracking-tight font-headline">Deadline Management</h2>
            <p className="text-muted-foreground">Create, view, and manage all your deadlines.</p>
        </div>
        <div className="flex items-center space-x-2">
          <CreateEventDialog>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Create Deadline
            </Button>
          </CreateEventDialog>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All Deadlines</CardTitle>
          <CardDescription>
             A list of all deadlines you've created.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EventsTable events={events} />
        </CardContent>
      </Card>
    </div>
  );
}
