import type { AppEvent, User, EntryLog } from '@/lib/definitions';

export let mockEvents: AppEvent[] = [
  {
    id: 'evt-1',
    name: 'Freshers Party 2024',
    date: '2024-10-29',
    time: '06:00 PM',
    venue: 'Main Auditorium',
    address: '123 University Ave, Cityville',
    contactInfo: 'events@university.edu',
    description: 'The annual welcome party for new students.',
    secretKey: 'supersecretkey123',
  },
  {
    id: 'evt-2',
    name: 'React Summit',
    date: '2024-11-15',
    time: '09:00 AM',
    venue: 'Convention Center',
    address: '456 Tech Park, Metropolia',
    contactInfo: 'info@reactsummit.com',
    description: 'A two-day conference on all things React.',
    secretKey: 'anothersecret456',
  },
];

export let mockUsers: User[] = [
  {
    id: 'usr-101',
    name: 'Alice Johnson',
    rollNo: 'R101',
    location: 'New York, NY',
    paymentStatus: 'Paid',
    eventId: 'evt-1',
    email: 'alice@example.com',
    phoneNumber: '1112223333',
    whatsappNumber: '1112223333',
    entered: false,
  },
  {
    id: 'usr-102',
    name: 'Bob Williams',
    rollNo: 'R102',
    location: 'San Francisco, CA',
    paymentStatus: 'Paid',
    eventId: 'evt-1',
    phoneNumber: '4445556666',
    entered: true,
    entryTime: '2024-10-29T09:15:00Z',
  },
  {
    id: 'usr-103',
    name: 'Charlie Brown',
    rollNo: 'R103',
    location: 'Austin, TX',
    paymentStatus: 'Unpaid',
    eventId: 'evt-1',
    email: 'charlie@example.com',
    entered: false,
  },
  {
    id: 'usr-201',
    name: 'Diana Prince',
    rollNo: 'R201',
    location: 'Chicago, IL',
    paymentStatus: 'Paid',
    eventId: 'evt-2',
    email: 'diana@example.com',
    entered: false,
  },
];

export const mockLogs: EntryLog[] = [
  {
    id: 'log-1',
    userName: 'Bob Williams',
    rollNo: 'R102',
    entryTime: '2024-10-29T09:15:00Z',
    eventId: 'evt-1'
  },
];

export function deleteUser(userId: string) {
  const index = mockUsers.findIndex(u => u.id === userId);
  if (index > -1) {
    mockUsers.splice(index, 1);
  }
}

export function deleteEvent(eventId: string) {
  const eventIndex = mockEvents.findIndex(e => e.id === eventId);
  if (eventIndex > -1) {
    mockEvents.splice(eventIndex, 1);
    // Also remove users associated with this event
    mockUsers = mockUsers.filter(u => u.eventId !== eventId);
  } else {
    throw new Error('Event not found');
  }
}
