import { Analytics } from "@/components/admin/analytics";
import { AddUserToEventDialog } from "@/components/admin/add-user-to-event-dialog";
import { Button } from "@/components/ui/button";
import { UserPlus, QrCode } from "lucide-react";
import { UsersTable } from "@/components/admin/users-table";
import { mockUsers } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { CreateEventDialog } from "@/components/admin/create-event-dialog";
import { PlusCircle } from 'lucide-react';


export default function AdminDashboardPage() {
  const recentUsers = mockUsers.slice(-5).reverse();

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight font-headline">Dashboard</h2>
        <div className="flex items-center space-x-2">
           <Button variant="outline" asChild>
            <Link href="/scan">
              <QrCode className="mr-2 h-4 w-4" />
              Scan QR
            </Link>
          </Button>
           <AddUserToEventDialog>
             <Button>
                <UserPlus className="mr-2 h-4 w-4" /> Add User
             </Button>
          </AddUserToEventDialog>
        </div>
      </div>
      <Analytics />
      <Card>
        <CardHeader>
          <CardTitle>Recent Registrations</CardTitle>
           <CardDescription>A list of the most recently added users across all events.</CardDescription>
        </CardHeader>
        <CardContent>
          <UsersTable users={recentUsers} />
        </CardContent>
      </Card>
    </div>
  );
}
