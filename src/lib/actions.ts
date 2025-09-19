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
  rollNo: z.string().min(1, 'Unique ID is required'),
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
    return { message: 'No user found with that Unique ID.' };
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

const addUserSchema = z.object({
  name: z.string().min(1, "Name is required"),
  rollNo: z.string().min(1, "Unique ID is required"),
  class: z.string().optional(),
  phoneNumber: z.string().optional(),
  email: z.string().email().optional(),
  eventId: z.string(),
});

export async function addUserAction(prevState: any, formData: FormData) {
  const validatedFields = addUserSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Failed to add user. Please check the fields.',
    };
  }

  const { name, rollNo, eventId, ...otherData } = validatedFields.data;
  
  const existingUser = mockUsers.find(u => u.rollNo.toLowerCase() === rollNo.toLowerCase() && u.eventId === eventId);
  if (existingUser) {
    return {
      errors: { rollNo: ["A user with this Unique ID already exists for this event."] },
      message: 'A user with this Unique ID already exists.',
    };
  }

  const newUser: User = {
    id: `usr-${Date.now()}`,
    name,
    rollNo,
    eventId,
    class: otherData.class || '',
    email: otherData.email,
    phoneNumber: otherData.phoneNumber,
    paymentStatus: 'Paid',
    entered: false,
  };

  mockUsers.push(newUser);
  revalidatePath('/admin/users');

  return {
    success: true,
    message: `Successfully added ${name}.`,
    user: newUser
  };
}

const csvUserSchema = z.object({
    name: z.string(),
    rollNo: z.string(),
    class: z.string(),
    email: z.string().email().optional(),
    phoneNumber: z.string().optional(),
    whatsappNumber: z.string().optional(),
});

export async function addUsersFromCsvAction(prevState: any, formData: FormData) {
  const csvDataString = formData.get('csvData') as string;
  const eventId = formData.get('eventId') as string;

  if (!csvDataString || !eventId) {
    return { success: false, message: 'Missing CSV data or Event ID.' };
  }

  try {
    const jsonData = JSON.parse(csvDataString);
    const usersToInsert = z.array(csvUserSchema).parse(jsonData);

    const newUsers: User[] = usersToInsert.map(u => ({
        id: `usr-${Date.now()}-${Math.random()}`,
        ...u,
        eventId,
        paymentStatus: 'Paid',
        entered: false,
    }));

    // In a real app, you'd insert these into your database
    mockUsers.push(...newUsers);
    
    revalidatePath('/admin/users');

    return { success: true, message: `Successfully added ${newUsers.length} users.`};

  } catch (error) {
    console.error('CSV processing error:', error);
    return { success: false, message: 'Failed to process CSV file. Make sure it is formatted correctly.' };
  }
}
