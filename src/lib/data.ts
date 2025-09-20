import type { AppEvent, User, EntryLog } from '@/lib/definitions';

export let mockEvents: AppEvent[] = [
  {
    id: 'evt-1',
    name: 'Freshers Party 2025-26',
    date: '2024-10-29',
    time: '18:00',
    venue: 'Deogiri College',
    address: 'CSM Nagar, Aurangabad, Maharashtra 431005',
    contactInfo: '+919561274934',
    description: 'The annual welcome party for new students of the CS & IT department.',
    secretKey: 'supersecretkey123',
  },
];

export let mockUsers: User[] = [
  {
    id: 'usr-101',
    name: 'Alice Johnson',
    uniqueId: 'R101',
    location: 'New York, NY',
    standard: 'FY',
    status: 'Approved',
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
    uniqueId: 'R102',
    location: 'San Francisco, CA',
    standard: 'SY',
    status: 'Approved',
    paymentStatus: 'Paid',
    eventId: 'evt-1',
    phoneNumber: '4445556666',
    entered: true,
    entryTime: '2024-10-29T09:15:00Z',
  },
  {
    id: 'usr-103',
    name: 'Charlie Brown',
    uniqueId: 'R103',
    location: 'Austin, TX',
    standard: 'TY',
    status: 'Pending',
    paymentStatus: 'Unpaid',
    eventId: 'evt-1',
    email: 'charlie@example.com',
    entered: false,
  },
];

export let mockLogs: EntryLog[] = [
  {
    id: 'log-1',
    userName: 'Bob Williams',
    uniqueId: 'R102',
    entryTime: '2024-10-29T09:15:00Z',
    eventId: 'evt-1'
  },
];

export function deleteUser(userId: string) {
  const index = mockUsers.findIndex(u => u.id === userId);
  if (index > -1) {
    mockUsers.splice(index, 1);
  } else {
    throw new Error('User not found');
  }
}

export function updateUser(userId: string, updatedData: Partial<Omit<User, 'id'>>) {
  const userIndex = mockUsers.findIndex(u => u.id === userId);
  if (userIndex > -1) {
    mockUsers[userIndex] = { ...mockUsers[userIndex], ...updatedData };
    return mockUsers[userIndex];
  } else {
    throw new Error('User not found');
  }
}

export function deleteEvent(eventId: string) {
  const eventIndex = mockEvents.findIndex(e => e.id === eventId);
  if (eventIndex > -1) {
    mockEvents.splice(eventIndex, 1);
    // Also remove users associated with this event
    mockUsers = mockUsers.filter(u => u.eventId !== eventId);
     // Also remove logs associated with this event
    mockLogs = mockLogs.filter(l => l.eventId !== eventId);
  } else {
    throw new Error('Event not found');
  }
}

export function updateEvent(eventId: string, updatedData: Partial<Omit<AppEvent, 'id' | 'secretKey'>>) {
  const eventIndex = mockEvents.findIndex(e => e.id === eventId);
  if (eventIndex > -1) {
    mockEvents[eventIndex] = { ...mockEvents[eventIndex], ...updatedData };
    return mockEvents[eventIndex];
  } else {
    throw new Error('Event not found');
  }
}
