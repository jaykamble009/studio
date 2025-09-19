import { QrPassView } from '@/components/admin/qr-pass-view';
import { mockEvents, mockUsers } from '@/lib/data';
import { notFound } from 'next/navigation';

export default function UserPassPage({ params }: { params: { userId: string } }) {
  const user = mockUsers.find((u) => u.id === params.userId);
  if (!user) {
    notFound();
  }

  const event = mockEvents.find((e) => e.id === user.eventId);
  if (!event) {
    notFound();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted p-4">
      <QrPassView user={user} event={event} />
    </div>
  );
}
