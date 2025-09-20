'use client';

import { QrPassView } from '@/components/admin/qr-pass-view';
import { getEvents, getUsers, getAdmins } from '@/lib/data';
import { AppEvent, User, Admin } from '@/lib/definitions';
import { notFound } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function UserPassPage({ params }: { params: { userId: string } }) {
  const [user, setUser] = useState<User | null>(null);
  const [event, setEvent] = useState<AppEvent | null>(null);
  const [eventAdmin, setEventAdmin] = useState<Admin | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const { userId } = params;
      const users = await getUsers();
      const foundUser = users.find((u) => u.id === userId);
      if (!foundUser) {
        notFound();
        return;
      }
      setUser(foundUser);

      const events = await getEvents();
      const foundEvent = events.find((e) => e.id === foundUser.eventId);
      if (!foundEvent) {
        notFound();
        return;
      }
      setEvent(foundEvent);

      if (foundEvent.adminId) {
        const admins = await getAdmins();
        const admin = admins.find(a => a.id === foundEvent.adminId);
        setEventAdmin(admin || null);
      }

      setLoading(false);
    }
    fetchData();
  }, [params]);

  if (loading) {
    return <div>Loading...</div>;
  }
  
  if (!user || !event) {
    return notFound();
  }
  
  if (user.status !== 'Approved') {
    return (
        <div className="flex flex-col min-h-screen items-center justify-center bg-muted p-4">
            <div className="w-full max-w-sm text-center p-4 mb-4 rounded-md border bg-card">
                 <h1 className="text-lg font-bold text-destructive">Pass Not Available</h1>
                <p className="text-sm text-muted-foreground">This user's registration is currently '{user.status}'. An 'Approved' status is required to view the pass.</p>
            </div>
        </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen items-center justify-center bg-muted p-4">
      <header className="w-full max-w-sm text-center p-4 mb-4 rounded-md border bg-card">
        <h1 className="text-lg font-bold text-primary">Event Pass Admin View</h1>
        <p className="text-sm text-muted-foreground">This is the admin view for the user's pass.</p>
      </header>
      <QrPassView user={user} event={event} eventAdmin={eventAdmin} />
    </div>
  );
}
