'use server';

import { z } from 'zod';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { mockUsers, mockEvents } from './data';
import type { User, QrData, AppEvent } from './definitions';

// Dummy state for demonstration
const userDB = [...mockUsers];

const loginSchema = z.object({
  adminId: z.string().min(1, 'Admin ID is required'),
  password: z.string().min(1, 'Password is required'),
});

export async function loginAction(prevState: any, formData: FormData) {
  const validatedFields = loginSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { adminId, password } = validatedFields.data;

  // In a real app, you'd check this against a database
  if (adminId === 'admin' && password === 'password') {
    // We would set a cookie or session here
  } else {
    return {
      message: 'Invalid credentials.',
    };
  }
  redirect('/admin');
}

const getPassSchema = z.object({
  rollNo: z.string().min(1, 'Roll number is required'),
});

export async function getPassAction(prevState: any, formData: FormData) {
  const validatedFields = getPassSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { rollNo } = validatedFields.data;
  const user = userDB.find((u) => u.rollNo.toLowerCase() === rollNo.toLowerCase());

  if (!user) {
    return { message: 'No user found with that Roll Number.' };
  }

  const event = mockEvents.find((e) => e.id === user.eventId);
  return { user, event };
}

export async function validateQrAction(qrDataString: string): Promise<{ status: 'success' | 'duplicate' | 'invalid', message: string, user?: User }> {
  let qrData: QrData;
  try {
    qrData = JSON.parse(qrDataString);
  } catch (error) {
    return { status: 'invalid', message: 'Invalid QR Code format.' };
  }

  const { userId, eventId, secretKey } = qrData;

  const event = mockEvents.find((e) => e.id === eventId);
  if (!event || event.secretKey !== secretKey) {
    return { status: 'invalid', message: 'Not Registered for this event. Invalid event key.' };
  }
  
  const userIndex = userDB.findIndex((u) => u.id === userId && u.eventId === eventId);

  if (userIndex === -1) {
    return { status: 'invalid', message: 'User not found or not registered for this event.' };
  }

  const user = userDB[userIndex];

  if (user.entered) {
    return { status: 'duplicate', message: `Duplicate Entry. ${user.name} already entered at ${new Date(user.entryTime!).toLocaleTimeString()}.` };
  }

  // Mark user as entered
  userDB[userIndex] = { ...user, entered: true, entryTime: new Date().toISOString() };
  revalidatePath('/admin');
  revalidatePath('/admin/logs');

  return { status: 'success', message: `Welcome, ${user.name}! Entry successful.`, user };
}

const createEventSchema = z.object({
  name: z.string().min(1, 'Event name is required'),
  date: z.string().min(1, 'Date is required'),
  venue: z.string().min(1, 'Venue is required'),
  description: z.string().optional(),
});

export async function createEventAction(prevState: any, formData: FormData) {
  const validatedFields = createEventSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Failed to create event. Please check the fields.',
    };
  }

  const { name, date, venue, description } = validatedFields.data;

  const newEvent: AppEvent = {
    id: `evt-${Date.now()}`,
    name,
    date,
    venue,
    description: description || '',
    secretKey: `secret-${Math.random().toString(36).substring(2, 10)}`,
  };

  // In a real app, you'd save this to a database
  mockEvents.unshift(newEvent);

  revalidatePath('/admin');
  revalidatePath('/admin/users');
  revalidatePath('/admin/logs');
  
  return {
    message: 'Event created successfully!',
    event: newEvent,
  };
}
