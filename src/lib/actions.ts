'use server';

import { z } from 'zod';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { mockUsers, mockEvents, deleteUser, deleteEvent, updateEvent } from './data';
import type { User, AppEvent } from './definitions';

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
  identifier: z.string().min(1, 'Unique ID is required'),
});

export async function getPassAction(prevState: any, formData: FormData) {
  const validatedFields = getPassSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { identifier } = validatedFields.data;
  const user = mockUsers.find((u) => u.rollNo.toLowerCase() === identifier.toLowerCase());

  if (!user) {
    return { message: 'No user found with that Unique ID. Please check the ID and try again.' };
  }

  const event = mockEvents.find((e) => e.id === user.eventId);
  
  if (!event) {
    // This case should ideally not happen if data is consistent
    return { message: 'Associated event not found.' };
  }

  return { user, event, message: null, errors: null };
}

export async function validateQrAction(qrDataString: string): Promise<{ status: 'success' | 'invalid' | 'error', message: string, user?: User, event?: AppEvent }> {
  let userId: string | undefined;

  try {
    const url = new URL(qrDataString);
    const pathParts = url.pathname.split('/');
    if (pathParts.length >= 5 && pathParts[1] === 'admin' && pathParts[2] === 'users' && pathParts[4] === 'pass') {
      userId = pathParts[3];
    } else {
       return { status: 'invalid', message: 'QR Code contains an invalid URL format.' };
    }
  } catch (error) {
     return { status: 'error', message: 'Invalid QR Code format. Expected a URL.' };
  }

  if (!userId) {
     return { status: 'invalid', message: 'Could not extract User ID from QR Code.' };
  }
  
  const user = mockUsers.find((u) => u.id === userId);

  if (!user) {
    return { status: 'invalid', message: `User with ID ${userId} not found.` };
  }
  
  const event = mockEvents.find(e => e.id === user.eventId);

  if (!event) {
    return { status: 'invalid', message: `Event for user ${user.name} not found.` };
  }
  
  if(!user.entered) {
    user.entered = true;
    user.entryTime = new Date().toISOString();
  }

  return { status: 'success', message: `User validated successfully.`, user, event };
}

const eventSchema = z.object({
  name: z.string().min(1, 'Event name is required'),
  date: z.string().min(1, 'Date is required'),
  time: z.string().min(1, 'Time is required'),
  venue: z.string().min(1, 'Venue is required'),
  address: z.string().min(1, 'Address is required'),
  contactInfo: z.string().min(1, 'Contact info is required'),
  description: z.string().optional(),
});


export async function createEventAction(prevState: any, formData: FormData) {
  const validatedFields = eventSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Failed to create event. Please check the fields.',
    };
  }

  const { name, date, time, venue, address, contactInfo, description } = validatedFields.data;

  const newEvent: AppEvent = {
    id: `evt-${Date.now()}`,
    name,
    date,
    time,
    venue,
    address,
    contactInfo,
    description: description || '',
    secretKey: `secret-${Math.random().toString(36).substring(2, 10)}`,
  };

  mockEvents.unshift(newEvent);

  revalidatePath('/admin/events');
  revalidatePath('/admin');
  
  return {
    success: true,
    message: 'Event created successfully!',
    event: newEvent,
  };
}

const updateEventSchema = eventSchema.extend({
  eventId: z.string(),
});

export async function updateEventAction(prevState: any, formData: FormData) {
  const validatedFields = updateEventSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Failed to update event. Please check the fields.',
    };
  }
  
  const { eventId, ...eventData } = validatedFields.data;

  try {
    const updated = updateEvent(eventId, eventData);
    revalidatePath('/admin/events');
    revalidatePath('/admin/users');
    revalidatePath('/admin');

    return {
      success: true,
      message: 'Event updated successfully!',
      event: updated,
    };
  } catch (error) {
     return {
      success: false,
      message: 'Failed to update event.',
    };
  }
}

const addUserSchema = z.object({
  name: z.string().min(1, "Name is required"),
  location: z.string().optional(),
  phoneNumber: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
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

  const { name, eventId, ...otherData } = validatedFields.data;
  
  const numericRollNos = mockUsers
    .map(u => parseInt(u.rollNo, 10))
    .filter(n => !isNaN(n) && n >= 111101);

  const nextRollNo = numericRollNos.length > 0 ? Math.max(...numericRollNos) + 1 : 111101;
  const finalRollNo = String(nextRollNo);

  const newUser: User = {
    id: `usr-${Date.now()}`,
    rollNo: finalRollNo,
    name,
    eventId,
    location: otherData.location || '',
    email: otherData.email || undefined,
    phoneNumber: otherData.phoneNumber,
    paymentStatus: 'Paid',
    entered: false,
  };

  mockUsers.push(newUser);
  revalidatePath('/admin/users');
  revalidatePath('/admin');


  return {
    success: true,
    message: `Successfully added ${name}. Their Unique ID is ${newUser.rollNo}.`,
    user: newUser
  };
}

const csvUserSchema = z.object({
    name: z.string(),
    rollNo: z.string().optional(),
    location: z.string().optional(),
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

    let nextRollNo = 111101;
    const numericRollNos = mockUsers
        .map(u => parseInt(u.rollNo, 10))
        .filter(n => !isNaN(n) && n >= 111101);
    if(numericRollNos.length > 0) {
        nextRollNo = Math.max(...numericRollNos) + 1;
    }

    const newUsers: User[] = usersToInsert.map((u, index) => ({
        id: `usr-${Date.now()}-${index}`,
        rollNo: u.rollNo || String(nextRollNo + index),
        ...u,
        location: u.location || '',
        eventId,
        paymentStatus: 'Paid',
        entered: false,
    }));

    mockUsers.push(...newUsers);
    
    revalidatePath('/admin/users');
    revalidatePath('/admin');

    return { success: true, message: `Successfully added ${newUsers.length} users.`};

  } catch (error) {
    console.error('CSV processing error:', error);
    if (error instanceof z.ZodError) {
        return { success: false, message: `CSV validation failed: ${error.errors.map(e => e.message).join(', ')}` };
    }
    return { success: false, message: 'Failed to process CSV file. Make sure it is formatted correctly with columns: name, location, phoneNumber, email.' };
  }
}

const removeUserSchema = z.object({
  userId: z.string(),
});

export async function removeUserAction(prevState: any, formData: FormData) {
  const validatedFields = removeUserSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      success: false,
      message: 'Invalid user ID.',
    };
  }

  const { userId } = validatedFields.data;

  try {
    deleteUser(userId);
    revalidatePath('/admin/users');
    revalidatePath('/admin');
    return {
      success: true,
      message: 'User removed successfully.',
    };
  } catch (error) {
    return {
      success: false,
      message: 'Failed to remove user.',
    };
  }
}

const removeEventSchema = z.object({
  eventId: z.string(),
});

export async function removeEventAction(prevState: any, formData: FormData) {
  const validatedFields = removeEventSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      success: false,
      message: 'Invalid event ID.',
    };
  }

  const { eventId } = validatedFields.data;

  try {
    deleteEvent(eventId);
    revalidatePath('/admin/users');
    revalidatePath('/admin');
    revalidatePath('/admin/logs');
    revalidatePath('/admin/events');

    return {
      success: true,
      message: 'Event and all its users removed successfully.',
    };
  } catch (error) {
    return {
      success: false,
      message: 'Failed to remove event.',
    };
  }
}
