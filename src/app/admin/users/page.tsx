import { UsersTable } from "@/components/admin/users-table";
import { Button } from "@/components/ui/button";
import { mockEvents, mockUsers } from "@/lib/data";
import { PlusCircle, Upload } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UploadCsvDialog } from "@/components/admin/upload-csv-dialog";
import { AddUserDialog } from "@/components/admin/add-user-dialog";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export default function UsersPage() {
  const eventId = mockEvents[0].id;
  const selectedEvent = mockEvents.find(e => e.id === eventId);
  const users = mockUsers.filter(u => u.eventId === eventId);
  
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-headline">Users & Passes</h2>
          <p className="text-muted-foreground">Manage attendees for your events.</p>
        </div>
        <div className="flex items-center space-x-2">
           <Select defaultValue={eventId}>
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
              <UploadCsvDialog eventId={eventId}>
                <Button variant="outline">
                  <Upload className="mr-2 h-4 w-4" /> Upload CSV
                </Button>
              </UploadCsvDialog>
              <AddUserDialog eventId={eventId}>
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
         <div className="flex items-center justify-center h-48 border border-dashed rounded-lg">
            <p className="text-muted-foreground">Select an event to manage users.</p>
         </div>
      )}

    </div>
  );
}
