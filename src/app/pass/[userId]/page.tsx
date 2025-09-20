'use client';
import { QrPassView } from '@/components/admin/qr-pass-view';
import { getEvents, getUsers } from '@/lib/data';
import { AppEvent, User } from '@/lib/definitions';
import { notFound } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function PublicUserPassPage({ params }: { params: { userId: string } }) {
  const [user, setUser] = useState<User | null>(null);
  const [event, setEvent] = useState<AppEvent | null>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    async function fetchData() {
      const { userId } = params;
      const users = await getUsers();
      const foundUser = users.find((u) => u.id === userId);
      
      if (!foundUser) {
        // We call notFound() directly if the user isn't in the database at all.
        return notFound();
      }
      setUser(foundUser);
      
      const events = await getEvents();
      const foundEvent = events.find((e) => e.id === foundUser.eventId);

      // We might have a user but no event, handle that case.
      if (foundUser && !foundEvent) {
         setLoading(false); // Stop loading, but event will be null
         return;
      }
      
      setEvent(foundEvent || null);
      setLoading(false);
    }
    fetchData();
  }, [params]);

  if (loading) {
    return (
        <div className="flex flex-col min-h-screen items-center justify-center bg-muted p-4">
             <p>Loading your pass...</p>
        </div>
    )
  }

  if (!user) {
    return notFound();
  }
  
  if (user.status !== 'Approved') {
    return (
        <div className="flex flex-col min-h-screen items-center justify-center bg-muted p-4">
            <div className="w-full max-w-sm text-center p-4 mb-4 rounded-md border bg-card">
                 <h1 className="text-lg font-bold text-destructive">Pass Not Available</h1>
                <p className="text-sm text-muted-foreground">Your registration is currently '{user.status}'. Please wait for admin approval before accessing your pass.</p>
            </div>
        </div>
    )
  }

  if (!event) {
     return (
        <div className="flex flex-col min-h-screen items-center justify-center bg-muted p-4">
            <div className="w-full max-w-sm text-center p-4 mb-4 rounded-md border bg-card">
                 <h1 className="text-lg font-bold text-destructive">Event Not Found</h1>
                <p className="text-sm text-muted-foreground">The event associated with your pass could not be found. Please contact support.</p>
            </div>
        </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen items-center justify-center bg-muted p-4">
       <header className="w-full max-w-sm text-center p-4 mb-4 rounded-md border bg-card">
        <h1 className="text-lg font-bold text-primary">Your Event Pass</h1>
      </header>
      <QrPassView user={user} event={event} />
    </div>
  );
}
