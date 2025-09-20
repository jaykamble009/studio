'use server';

import fs from 'fs/promises';
import path from 'path';
import type { AppEvent, User, EntryLog } from '@/lib/definitions';

const eventsPath = path.join(process.cwd(), 'src/lib/data/events.json');
const usersPath = path.join(process.cwd(), 'src/lib/data/users.json');
const logsPath = path.join(process.cwd(), 'src/lib/data/logs.json');

async function readData<T>(filePath: string): Promise<T[]> {
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data) as T[];
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      return []; // File doesn't exist, return empty array
    }
    throw error;
  }
}

async function writeData<T>(filePath: string, data: T[]): Promise<void> {
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

export async function getEvents(): Promise<AppEvent[]> {
  return readData<AppEvent>(eventsPath);
}

export async function getUsers(): Promise<User[]> {
  return readData<User>(usersPath);
}

export async function getLogs(): Promise<EntryLog[]> {
  return readData<EntryLog>(logsPath);
}

export async function addEvent(event: AppEvent): Promise<void> {
    const events = await getEvents();
    events.unshift(event);
    await writeData(eventsPath, events);
}

export async function addUser(user: User): Promise<void> {
    const users = await getUsers();
    users.push(user);
    await writeData(usersPath, users);
}

export async function addLog(log: EntryLog): Promise<void> {
    const logs = await getLogs();
    logs.push(log);
    await writeData(logsPath, logs);
}


export async function deleteUser(userId: string): Promise<void> {
  let users = await getUsers();
  const initialLength = users.length;
  users = users.filter(u => u.id !== userId);
  if (users.length === initialLength) {
    throw new Error('User not found');
  }
  await writeData(usersPath, users);
}

export async function updateUser(userId: string, updatedData: Partial<Omit<User, 'id'>>): Promise<User> {
  const users = await getUsers();
  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex > -1) {
    users[userIndex] = { ...users[userIndex], ...updatedData };
    await writeData(usersPath, users);
    return users[userIndex];
  } else {
    throw new Error('User not found');
  }
}

export async function deleteEvent(eventId: string): Promise<void> {
  let events = await getEvents();
  let users = await getUsers();
  let logs = await getLogs();

  const eventIndex = events.findIndex(e => e.id === eventId);
  if (eventIndex > -1) {
    events.splice(eventIndex, 1);
    users = users.filter(u => u.eventId !== eventId);
    logs = logs.filter(l => l.eventId !== eventId);

    await writeData(eventsPath, events);
    await writeData(usersPath, users);
    await writeData(logsPath, logs);
  } else {
    throw new Error('Event not found');
  }
}

export async function updateEvent(eventId: string, updatedData: Partial<Omit<AppEvent, 'id' | 'secretKey'>>): Promise<AppEvent> {
  const events = await getEvents();
  const eventIndex = events.findIndex(e => e.id === eventId);
  if (eventIndex > -1) {
    events[eventIndex] = { ...events[eventIndex], ...updatedData };
    await writeData(eventsPath, events);
    return events[eventIndex];
  } else {
    throw new Error('Event not found');
  }
}

// These are now for initial data seeding if files don't exist
const mockEvents: AppEvent[] = [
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

const mockUsers: User[] = [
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

const mockLogs: EntryLog[] = [
  {
    id: 'log-1',
    userName: 'Bob Williams',
    uniqueId: 'R102',
    entryTime: '2024-10-29T09:15:00Z',
    eventId: 'evt-1'
  },
];
