'use server';

import { z } from 'zod';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { 
  getUsers, 
  getEvents, 
  deleteUser, 
  deleteEvent, 
  updateUser, 
  updateEvent, 
  addUser, 
  addEvent, 
  addLog,
  getLogs
} from './data';
import type { User, AppEvent, EntryLog } from './definitions';

/**
 * Parses a custom date (DD/MM/YY) and time (HH.MM AM/PM) string into a Date object.
 * @param dateStr - The date string in DD/MM/YY format.
 * @param timeStr - The time string in HH.MM AM/PM or HH:MM format.
 * @returns A Date object or null if parsing fails.
 */
function parseCustomDateTime(dateStr: string, timeStr: string): Date | null {
  try {
    // Parse date
    const dateParts = dateStr.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
    if (!dateParts) return null;
    const day = parseInt(dateParts[1], 10);
    const month = parseInt(dateParts[2], 10) - 1; // Month is 0-indexed
    let year = parseInt(dateParts[3], 10);
    if (year < 100) {
      year += 2000; // Assume 21st century for 2-digit years
    }

    // Parse time
    const timeRegex = /(\d{1,2})[:.](\d{2})\s*(AM|PM)?/i;
    const timeParts = timeStr.match(timeRegex);
    if (!timeParts) return null;
    
    let hours = parseInt(timeParts[1], 10);
    const minutes = parseInt(timeParts[2], 10);
    const ampm = timeParts[3]?.toUpperCase();

    if (ampm === 'PM' && hours < 12) {
      hours += 12;
    }
    if (ampm === 'AM' && hours === 12) {
      hours = 0; // Midnight case
    }
    
    return new Date(year, month, day, hours, minutes);
  } catch (error) {
    console.error("Error parsing date/time:", error);
    return null;
  }
}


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

export async function getPassAction(prevState: any, formData: FormData): Promise<{
    user?: User;
    event?: AppEvent;
    message: string | null;
    errors?: { identifier?: string[] };
} | null> {
  const validatedFields = getPassSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: null,
    };
  }

  const { identifier } = validatedFields.data;
  const users = await getUsers();
  const user = users.find((u) => u.uniqueId.toLowerCase() === identifier.toLowerCase());

  if (!user) {
    return { message: 'No user found with that Unique ID. Please check the ID and try again.' };
  }
  
  if (user.status === 'Pending') {
    return { message: 'Your registration request is under review. Please wait for admin approval. This may take 5–10 minutes.', user };
  }

  if (user.status === 'Rejected') {
    return { message: 'Your registration request for this event has been rejected. Please contact the event organizer for more details.', user };
  }

  const events = await getEvents();
  const event = events.find((e) => e.id === user.eventId);
  
  if (!event) {
    // This case should ideally not happen if data is consistent
    return { message: 'Associated event not found.' };
  }

  return { user, event, message: null, errors: undefined };
}

export async function validateQrAction(qrDataString: string): Promise<{ status: 'success' | 'invalid' | 'error', message: string, user?: User, event?: AppEvent }> {
  let userId: string | undefined;

  try {
    // Check if it's a full URL or a relative path
    let path;
    if (qrDataString.startsWith('http')) {
      const url = new URL(qrDataString);
      path = url.pathname;
    } else {
      path = qrDataString;
    }

    const pathParts = path.split('/');
    // Expected path: /pass/{userId}
    if (pathParts.length === 3 && pathParts[1] === 'pass') {
      userId = pathParts[2];
    } else {
       return { status: 'invalid', message: 'QR Code contains an invalid URL format.' };
    }
  } catch (error) {
     return { status: 'error', message: 'Invalid QR Code format. Expected a URL or a relative path.' };
  }

  if (!userId) {
     return { status: 'invalid', message: 'Could not extract User ID from QR Code.' };
  }
  
  const users = await getUsers();
  const user = users.find((u) => u.id === userId);

  if (!user) {
    return { status: 'invalid', message: `User with ID ${userId} not found.` };
  }

  if (user.entered) {
    const eventForUser = await getEvents().then(events => events.find(e => e.id === user.eventId));
    return { status: 'invalid', message: 'User has already checked in.', user, event: eventForUser };
  }
  
  const events = await getEvents();
  const event = events.find(e => e.id === user.eventId);

  if (!event) {
    return { status: 'invalid', message: `Event for user ${user.name} not found.` };
  }

  if (user.status !== 'Approved') {
    return { status: 'invalid', message: `User ${user.name} is not approved for this event. Status: ${user.status}`, user, event };
  }
  
  if(!user.entered) {
    const entryTime = new Date().toISOString();
    await updateUser(user.id, { entered: true, entryTime: entryTime });
    
    const newLog: EntryLog = {
      id: `log-${Date.now()}`,
      userName: user.name,
      uniqueId: user.uniqueId,
      entryTime: entryTime,
      eventId: user.eventId,
    };
    await addLog(newLog);

    revalidatePath('/admin/logs');
    revalidatePath('/admin');
  }

  // Re-fetch the user to get the latest data after update
  const updatedUser = await getUsers().then(users => users.find(u => u.id === userId)!);

  return { status: 'success', message: `User validated successfully.`, user: updatedUser, event };
}

const eventSchema = z.object({
  name: z.string().min(1, 'Event name is required'),
  date: z.string().min(1, 'Date is required'),
  time: z.string().min(1, 'Time is required'),
  venue: z.string().min(1, 'Venue is required'),
  address: z.string().min(1, 'Address is required'),
  contactInfo: z.string().min(1, 'Contact info is required'),
  description: z.string().optional(),
  registrationStartDate: z.string().optional(),
  registrationStartTime: z.string().optional(),
  registrationEndDate: z.string().optional(),
  registrationEndTime: z.string().optional(),
});


export async function createEventAction(prevState: any, formData: FormData) {
  const validatedFields = eventSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Failed to create event. Please check the fields.',
    };
  }

  const { name, date, time, venue, address, contactInfo, description, registrationStartDate, registrationStartTime, registrationEndDate, registrationEndTime } = validatedFields.data;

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
    registrationStartDate,
    registrationStartTime,
    registrationEndDate,
    registrationEndTime,
  };

  await addEvent(newEvent);

  revalidatePath('/admin/events');
  revalidatePath('/admin/users');
  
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
    const updated = await updateEvent(eventId, eventData);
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
  standard: z.string().min(1, "Standard is required"),
  location: z.string().optional(),
  phoneNumber: z.string().length(10, "Contact number must be exactly 10 digits.").refine(val => /^\d{10}$/.test(val), "Invalid phone number format."),
  email: z.string().email("Invalid email address"),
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

  const { name, eventId, email, phoneNumber, ...otherData } = validatedFields.data;
  const users = await getUsers();
  const existingUser = users.find(u => u.email === email || u.phoneNumber === phoneNumber);
  if (existingUser) {
    return {
      success: false,
      message: 'A user with this email or phone number already exists.',
    };
  }
  
  const finalUniqueId = `R1${Math.floor(100000 + Math.random() * 900000)}`;

  const newUser: User = {
    id: `usr-${Date.now()}`,
    uniqueId: finalUniqueId,
    name,
    eventId,
    email,
    phoneNumber,
    standard: otherData.standard,
    location: otherData.location || '',
    status: 'Approved', // Users added by admin are auto-approved
    paymentStatus: 'Paid',
    entered: false,
  };

  await addUser(newUser);
  revalidatePath('/admin/users');
  revalidatePath('/admin');


  return {
    success: true,
    message: `Successfully added ${name}. Their Unique ID is ${newUser.uniqueId}.`,
    user: newUser
  };
}

const csvUserSchema = z.object({
    name: z.string(),
    uniqueId: z.string().optional(),
    location: z.string().optional(),
    email: z.string().email().optional(),
    phoneNumber: z.string().optional(),
    whatsappNumber: z.string().optional(),
    standard: z.string().optional(),
});

export async function addUsersFromCsvAction(prevState: any, formData: FormData) {
  const csvDataString = formData.get('csvData') as string;
  const eventId = formData.get('eventId') as string;
  const users = await getUsers();

  if (!csvDataString || !eventId) {
    return { success: false, message: 'Missing CSV data or Event ID.' };
  }

  try {
    const jsonData = JSON.parse(csvDataString);
    const usersToInsert = z.array(csvUserSchema).parse(jsonData);

    for (const u of usersToInsert) {
        const newUser: User = {
            id: `usr-${Date.now()}-${u.name.replace(/\s/g, '')}`,
            uniqueId: u.uniqueId || `R1${Math.floor(100000 + Math.random() * 900000)}`,
            name: u.name,
            email: u.email,
            phoneNumber: u.phoneNumber,
            standard: u.standard || 'N/A',
            location: u.location || '',
            eventId,
            status: 'Approved',
            paymentStatus: 'Paid',
            entered: false,
        };
        await addUser(newUser);
    }
    
    revalidatePath('/admin/users');
    revalidatePath('/admin');

    return { success: true, message: `Successfully added ${usersToInsert.length} users.`};

  } catch (error) {
    console.error('CSV processing error:', error);
    if (error instanceof z.ZodError) {
        return { success: false, message: `CSV validation failed: ${error.errors.map(e => e.message).join(', ')}` };
    }
    return { success: false, message: 'Failed to process CSV file. Make sure it is formatted correctly with columns: name, location, phoneNumber, email, standard.' };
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
    await deleteUser(userId);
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
    await deleteEvent(eventId);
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

const registrationSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phoneNumber: z.string().length(10, "Contact number must be exactly 10 digits.").refine(val => /^\d{10}$/.test(val), "Invalid phone number format."),
  standard: z.string().min(1, "Standard is required"),
  email: z.string().email("A valid email is required"),
});

export async function registerUserAction(prevState: any, formData: FormData) {
  const validatedFields = registrationSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      success: false,
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Please check the fields and try again."
    };
  }
  
  const { name, phoneNumber, standard, email } = validatedFields.data;

  let events = await getEvents();
  // If no events exist, create a default one to register against.
  if (events.length === 0) {
    const defaultEvent: AppEvent = {
        id: 'evt-default',
        name: 'General Event',
        date: new Date().toISOString().split('T')[0],
        time: '00:00',
        venue: 'To be announced',
        address: 'N/A',
        contactInfo: 'N/A',
        description: 'Default event for registrations.',
        secretKey: 'defaultsecret',
    };
    await addEvent(defaultEvent);
    events = [defaultEvent];
    revalidatePath('/admin/events');
  }

  const now = new Date();
  const activeEvent = events.find(event => {
    // If no registration dates are set, assume it's always open.
    if (!event.registrationStartDate || !event.registrationEndDate || !event.registrationStartTime || !event.registrationEndTime) {
      return true;
    }
    const startDate = parseCustomDateTime(event.registrationStartDate, event.registrationStartTime);
    const endDate = parseCustomDateTime(event.registrationEndDate, event.registrationEndTime);
    
    if (!startDate || !endDate) return true; // Fallback to open if parsing fails

    return now >= startDate && now <= endDate;
  });


  if (!activeEvent) {
    const firstEvent = events[0];
    return { 
      success: false, 
      message: `Registration for this event is closed. Please contact the admin at ${firstEvent?.contactInfo || 'the organizer'}.`,
      contactInfo: firstEvent?.contactInfo
    };
  }
  
  const users = await getUsers();
  const existingUser = users.find(u => u.email === email || u.phoneNumber === phoneNumber);
  if (existingUser) {
    return { success: false, message: "A user with this email or phone number already exists." };
  }

  const uniqueId = `R1${Math.floor(100000 + Math.random() * 900000)}`;

  const newUser: User = {
    id: `usr-${Date.now()}`,
    name,
    uniqueId,
    phoneNumber: phoneNumber,
    standard,
    email,
    eventId: activeEvent.id,
    status: 'Pending',
    location: '',
    paymentStatus: 'Unpaid',
    entered: false,
  };

  await addUser(newUser);
  revalidatePath('/admin/users');
  revalidatePath('/admin');

  return {
    success: true,
    uniqueId: uniqueId,
    message: 'Registration successful! Your Unique ID is displayed below.'
  };
}


export async function updateUserStatusAction(userId: string, status: 'Approved' | 'Rejected') {
    try {
        await updateUser(userId, { status });
        revalidatePath('/admin/users');
        revalidatePath('/admin');

        return { success: true, message: `User status updated to ${status}.` };
    } catch (error) {
        return { success: false, message: 'An error occurred while updating user status.' };
    }
}
