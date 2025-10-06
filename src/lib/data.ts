
'use server';

import fs from 'fs/promises';
import path from 'path';
import type { AppEvent, User, EntryLog, Admin, RefundRequest, AuditLog } from '@/lib/definitions';

const dataDir = path.join(process.cwd(), 'src/lib/data');
const eventsPath = path.join(dataDir, 'events.json');
const usersPath = path.join(dataDir, 'users.json');
const logsPath = path.join(dataDir, 'logs.json');
const adminsPath = path.join(dataDir, 'admins.json');
const refundsPath = path.join(dataDir, 'refunds.json');
const auditLogPath = path.join(dataDir, 'audit-log.json');


type Cache<T> = {
  data: T[] | null;
  timestamp: number | null;
};

const CACHE_DURATION_MS = 1000; // 1 second

const eventsCache: Cache<AppEvent> = { data: null, timestamp: null };
const usersCache: Cache<User> = { data: null, timestamp: null };
const logsCache: Cache<EntryLog> = { data: null, timestamp: null };
const adminsCache: Cache<Admin> = { data: null, timestamp: null };
const refundsCache: Cache<RefundRequest> = { data: null, timestamp: null };
const auditLogCache: Cache<AuditLog> = { data: null, timestamp: null };


async function readData<T>(filePath: string, cache: Cache<T>): Promise<T[]> {
  const now = Date.now();
  if (cache.data && cache.timestamp && (now - cache.timestamp < CACHE_DURATION_MS)) {
    return cache.data;
  }

  try {
    const data = await fs.readFile(filePath, 'utf-8');
    const parsedData = JSON.parse(data) as T[];
    cache.data = parsedData;
    cache.timestamp = now;
    return parsedData;
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      await fs.mkdir(dataDir, { recursive: true });
      await writeData(filePath, []);
      return []; // File doesn't exist, create it and return empty array
    }
    throw error;
  }
}

function invalidateCache() {
    eventsCache.timestamp = null;
    usersCache.timestamp = null;
    logsCache.timestamp = null;
    adminsCache.timestamp = null;
    refundsCache.timestamp = null;
    auditLogCache.timestamp = null;
}

async function writeData<T>(filePath: string, data: T[]): Promise<void> {
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
  invalidateCache();
}

export async function getEvents(): Promise<AppEvent[]> {
  return readData<AppEvent>(eventsPath, eventsCache);
}

export async function getUsers(): Promise<User[]> {
  return readData<User>(usersPath, usersCache);
}

export async function getLogs(): Promise<EntryLog[]> {
  return readData<EntryLog>(logsPath, logsCache);
}

export async function getAdmins(): Promise<Admin[]> {
  return readData<Admin>(adminsPath, adminsCache);
}

export async function getRefunds(): Promise<RefundRequest[]> {
  return readData<RefundRequest>(refundsPath, refundsCache);
}

export async function getAuditLogs(): Promise<AuditLog[]> {
  const logs = await readData<AuditLog>(auditLogPath, auditLogCache);
  return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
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

export async function addAdmin(admin: Admin): Promise<void> {
    const admins = await getAdmins();
    admins.push(admin);
    await writeData(adminsPath, admins);
}

export async function addLog(log: EntryLog): Promise<void> {
    const logs = await getLogs();
    logs.push(log);
    await writeData(logsPath, logs);
}

export async function addRefundRequest(request: RefundRequest): Promise<void> {
    const requests = await getRefunds();
    requests.push(request);
    await writeData(refundsPath, requests);
}

export async function addAuditLog(log: Omit<AuditLog, 'id' | 'timestamp'>): Promise<void> {
    const logs = await getAuditLogs();
    const newLog: AuditLog = {
      ...log,
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    logs.unshift(newLog);
    await writeData(auditLogPath, logs);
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
  let allEvents = await getEvents();
  let users = await getUsers();
  let logs = await getLogs();

  const eventIndex = allEvents.findIndex(e => e.id === eventId);
  if (eventIndex > -1) {
    const deletedEvent = allEvents[eventIndex];
    
    // Filter out the deleted event
    const remainingEvents = allEvents.filter(e => e.id !== eventId);
    
    // Filter users and logs associated with the deleted event
    users = users.filter(u => u.eventId !== eventId);
    logs = logs.filter(l => l.eventId !== eventId);

    if (deletedEvent.adminId) {
        let admins = await getAdmins();
        const adminToDelete = admins.find(a => a.id === deletedEvent.adminId);
        
        // Check if the admin is assigned to any of the *remaining* events.
        const isAssignedToOtherEvents = remainingEvents.some(e => e.adminId === deletedEvent.adminId);

        if (adminToDelete && adminToDelete.role !== 'Admin' && !isAssignedToOtherEvents) {
            admins = admins.filter(a => a.id !== deletedEvent.adminId);
            await writeData(adminsPath, admins);
        }
    }
    
    await writeData(eventsPath, remainingEvents);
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

export async function deleteAdmin(adminId: string): Promise<void> {
  let admins = await getAdmins();
  const initialLength = admins.length;
  admins = admins.filter(a => a.id !== adminId);
  if (admins.length === initialLength) {
    throw new Error('Admin not found');
  }
  await writeData(adminsPath, admins);
}

export async function updateAdmin(adminId: string, updatedData: Partial<Omit<Admin, 'role'>>): Promise<Admin> {
    const admins = await getAdmins();
    const adminIndex = admins.findIndex(a => a.id === adminId);
    if (adminIndex > -1) {
        admins[adminIndex] = { ...admins[adminIndex], ...updatedData };
        await writeData(adminsPath, admins);
        return admins[adminIndex];
    } else {
        throw new Error('Admin not found');
    }
}

export async function updateRefund(refundId: string, updatedData: Partial<Omit<RefundRequest, 'id'>>): Promise<RefundRequest> {
  const refunds = await getRefunds();
  const refundIndex = refunds.findIndex(r => r.id === refundId);
  if (refundIndex > -1) {
    refunds[refundIndex] = { ...refunds[refundIndex], ...updatedData };
    await writeData(refundsPath, refunds);
    return refunds[refundIndex];
  } else {
    throw new Error('Refund request not found');
  }
}
