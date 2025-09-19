'use client';

import { useState } from 'react';
import { LogsTable } from "@/components/admin/logs-table";
import { mockEvents, mockLogs } from "@/lib/data";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function LogsPage() {
  const [selectedEventId, setSelectedEventId] = useState<string | undefined>(mockEvents[0]?.id);
  const logs = selectedEventId ? mockLogs.filter(log => log.eventId === selectedEventId) : [];

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-headline">Entry Logs</h2>
          <p className="text-muted-foreground">Live view of user entries and exits.</p>
        </div>
      </div>
       <div className="mb-4">
        <Select value={selectedEventId} onValueChange={setSelectedEventId}>
          <SelectTrigger className="w-[280px]">
            <SelectValue placeholder="Select an event" />
          </SelectTrigger>
          <SelectContent>
            {mockEvents.map(event => (
              <SelectItem key={event.id} value={event.id}>
                {event.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <LogsTable logs={logs} />
    </div>
  );
}
