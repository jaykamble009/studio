'use client';
import { Analytics } from "@/components/admin/analytics";
import { AddUserToEventDialog } from "@/components/admin/add-user-to-event-dialog";
import { Button } from "@/components/ui/button";
import { UserPlus, QrCode } from "lucide-react";
import { UsersTable } from "@/components/admin/users-table";
import { getUsers } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { User } from "@/lib/definitions";
import { useEffect, useState } from "react";

export default function AdminDashboardPage() {
  const [pendingUsers, setPendingUsers] = useState<User[]>([]);

  useEffect(() => {
    getUsers().then(users => {
      setPendingUsers(users.filter(u => u.status === 'Pending').reverse());
    });
  }, []);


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
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Pending Registration Requests</CardTitle>
            <CardDescription>
              Review and approve or reject new user registrations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <UsersTable users={pendingUsers} />
          </CardContent>
        </Card>
      </div>

    </div>
  );
}
