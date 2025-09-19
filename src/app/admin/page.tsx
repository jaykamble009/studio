import { Analytics } from "@/components/admin/analytics";
import { AddUserToEventDialog } from "@/components/admin/add-user-to-event-dialog";
import { CreateEventDialog } from "@/components/admin/create-event-dialog";
import { Button } from "@/components/ui/button";
import { PlusCircle, UserPlus } from "lucide-react";

export default function AdminDashboardPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight font-headline">Dashboard</h2>
        <div className="flex items-center space-x-2">
           <AddUserToEventDialog>
             <Button variant="outline">
                <UserPlus className="mr-2 h-4 w-4" /> Add User
             </Button>
          </AddUserToEventDialog>
          <CreateEventDialog>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Create Event
            </Button>
          </CreateEventDialog>
        </div>
      </div>
      <Analytics />
    </div>
  );
}
