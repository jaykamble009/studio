import { QrPassView } from '@/components/admin/qr-pass-view';
import { mockEvents, mockUsers } from '@/lib/data';
import { notFound } from 'next/navigation';

export default function PublicUserPassPage({ params }: { params: { userId: string } }) {
  const user = mockUsers.find((u) => u.id === params.userId);
  if (!user) {
    notFound();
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

  const event = mockEvents.find((e) => e.id === user.eventId);
  if (!event) {
    notFound();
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
