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
  getAdmins,
  addAdmin
} from './data';
import type { User, AppEvent, EntryLog, Admin } from './definitions';
import { parse } from 'date-fns';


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
  const admins = await getAdmins();
  const admin = admins.find(a => a.id === adminId && a.password === password);

  if (admin) {
    return {
      success: true,
      adminId: admin.id,
    };
  } else {
    return {
      message: 'Invalid credentials.',
    };
  }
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
    return { message: 'Your registration is pending approval. Please check back later.', user };
  }

  if (user.status === 'Rejected') {
    return { message: 'Your registration request for this event has been rejected. Please contact the event organizer for more details.', user };
  }

  const events = await getEvents();
  const event = events.find((e) => e.id === user.eventId);
  
  if (!event) {
    return { message: 'Associated event not found.' };
  }

  return { user, event, message: null, errors: undefined };
}

export async function validateQrAction(qrDataString: string): Promise<{ status: 'success' | 'invalid' | 'error', message: string, user?: User, event?: AppEvent }> {
  let userId: string | undefined;

  try {
    let path;
    if (qrDataString.startsWith('http')) {
      const url = new URL(qrDataString);
      path = url.pathname;
    } else {
      path = qrDataString;
    }

    const pathParts = path.split('/');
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

  const updatedUser = await getUsers().then(users => users.find(u => u.id === userId)!);

  return { status: 'success', message: `User validated successfully.`, user: updatedUser, event };
}

function parseFlexibleDate(dateString?: string): Date | null {
  if (!dateString) return null;
   try {
    // Try parsing 'd/M/yy'
    return parse(dateString, 'd/M/yy', new Date());
  } catch (e) {
     try {
      // Fallback to parsing ISO 8601
      const d = new Date(dateString);
      // Check if the date is valid
      if (!isNaN(d.getTime())) {
         return new Date(d.valueOf() + d.getTimezoneOffset() * 60 * 1000);
      }
    } catch (e2) {
       console.error("Could not parse date", dateString);
       return null;
    }
  }
  return null;
}


function parseDateTime(dateStr: string, timeStr: string): Date | null {
  if (!dateStr || !timeStr) return null;
  try {
    const datePart = parseFlexibleDate(dateStr);
    if (!datePart) return null;

    const [time, modifier] = timeStr.split(' ');
    let [hours, minutes] = time.split(/[:.]/).map(Number); // Handles HH:MM and HH.MM

    if (modifier.toUpperCase() === 'PM' && hours < 12) {
      hours += 12;
    }
    if (modifier.toUpperCase() === 'AM' && hours === 12) {
      hours = 0;
    }

    const finalDate = new Date(datePart);
    finalDate.setHours(hours, minutes, 0, 0);

    if (isNaN(finalDate.getTime())) {
      return null;
    }
    return finalDate;
  } catch (e) {
    console.error('Error parsing date/time:', e);
    return null;
  }
}


const eventSchema = z.object({
  creatorId: z.string(),
  name: z.string().min(1, 'Event name is required'),
  date: z.string().min(1, 'Date is required'),
  time_hr: z.string().min(1, 'Hour is required'),
  time_min: z.string().min(1, 'Minute is required'),
  time_ampm: z.string().min(1, 'AM/PM is required'),
  venue: z.string().min(1, 'Venue is required'),
  address: z.string().min(1, 'Address is required'),
  description: z.string().optional(),
  departments: z.string().optional(),
  
  // Registration window fields
  registrationStartDate: z.string().optional(),
  reg_start_time_hr: z.string().optional(),
  reg_start_time_min: z.string().optional(),
  reg_start_time_ampm: z.string().optional(),
  registrationEndDate: z.string().optional(),
  reg_end_time_hr: z.string().optional(),
  reg_end_time_min: z.string().optional(),
  reg_end_time_ampm: z.string().optional(),

  // Admin creation fields (for SuperAdmin)
  adminName: z.string().optional(),
  adminId: z.string().optional(),
  adminPassword: z.string().optional(),
  adminPhoneNumber: z.string().optional().refine(val => !val || /^\d{10}$/.test(val), {
    message: "Contact number must be exactly 10 digits.",
  }),
});


export async function createEventAction(prevState: any, formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  const validatedFields = eventSchema.safeParse(rawData);
  
  if (!validatedFields.success) {
    const errors: Record<string, any> = validatedFields.error.flatten().fieldErrors;
    if (!rawData.time_hr || !rawData.time_min || !rawData.time_ampm) {
       errors.time = ['Time is incomplete.'];
    }
    return {
      errors,
      message: 'Failed to create event. Please check the fields.',
    };
  }

  const { 
    creatorId, name, date, time_hr, time_min, time_ampm, venue, address, description, departments,
    registrationStartDate, reg_start_time_hr, reg_start_time_min, reg_start_time_ampm,
    registrationEndDate, reg_end_time_hr, reg_end_time_min, reg_end_time_ampm,
    adminName, adminId, adminPassword, adminPhoneNumber 
  } = validatedFields.data;

  const allAdmins = await getAdmins();
  const creator = allAdmins.find(a => a.id === creatorId);

  if (!creator) {
    return { message: 'Unauthorized action.' };
  }

  let finalAdminId = creatorId;
  let finalAdminContact = creator.phoneNumber;

  if (creator.role === 'SuperAdmin') {
    if (adminName && adminId && adminPassword && adminPhoneNumber) {
       if (allAdmins.some(a => a.id === adminId)) {
        return {
          errors: { adminId: ['This Admin ID is already taken.'] },
          message: 'Failed to create event.'
        };
      }
      const newAdmin: Admin = {
        id: adminId,
        name: adminName,
        password: adminPassword, // In a real app, this would be hashed
        role: 'EventAdmin',
        phoneNumber: adminPhoneNumber
      };
      await addAdmin(newAdmin);
      finalAdminId = newAdmin.id;
      finalAdminContact = newAdmin.phoneNumber;
    } else if (adminName || adminId || adminPassword || adminPhoneNumber) {
       // SuperAdmin must fill all fields to create a new admin
       return { 
         errors: { adminName: ['All admin fields are required to create a new Event Admin.'] },
         message: "To assign a new admin, all 'Assign New Event Admin' fields must be filled out. Leave them blank to assign to yourself." 
       };
    }
  }

  const time = `${time_hr}:${time_min} ${time_ampm}`;
  const registrationStartTime = (reg_start_time_hr && reg_start_time_min && reg_start_time_ampm) 
    ? `${reg_start_time_hr}:${reg_start_time_min} ${reg_start_time_ampm}`
    : undefined;
  const registrationEndTime = (reg_end_time_hr && reg_end_time_min && reg_end_time_ampm)
    ? `${reg_end_time_hr}:${reg_end_time_min} ${reg_end_time_ampm}`
    : undefined;

  const departmentList = departments ? departments.split(',').map(d => d.trim()).filter(Boolean) : [];
  
  const newEvent: AppEvent = {
    id: `evt-${Date.now()}`,
    name,
    date,
    time,
    venue,
    address,
    contactInfo: finalAdminContact || '',
    description: description || '',
    secretKey: `secret-${Math.random().toString(36).substring(2, 10)}`,
    adminId: finalAdminId,
    departments: departmentList,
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
    message: creator.role === 'SuperAdmin' && adminName ? 'Event created and new Event Admin assigned!' : 'Event created successfully!',
    event: newEvent,
  };
}

const updateEventSchema = eventSchema.omit({ creatorId: true, adminId: true, adminName: true, adminPassword: true, adminPhoneNumber: true }).extend({
  eventId: z.string(),
});

export async function updateEventAction(prevState: any, formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  const validatedFields = updateEventSchema.safeParse(rawData);

  if (!validatedFields.success) {
    const errors: Record<string, any> = validatedFields.error.flatten().fieldErrors;
    if (!rawData.time_hr || !rawData.time_min || !rawData.time_ampm) {
       errors.time = ['Time is incomplete.'];
    }
    return {
      errors,
      message: 'Failed to update event. Please check the fields.',
    };
  }
  
  const { 
    eventId, time_hr, time_min, time_ampm, departments,
    reg_start_time_hr, reg_start_time_min, reg_start_time_ampm,
    reg_end_time_hr, reg_end_time_min, reg_end_time_ampm,
    ...eventData 
  } = validatedFields.data;
  
  const time = `${time_hr}:${time_min} ${time_ampm}`;
  const registrationStartTime = (reg_start_time_hr && reg_start_time_min && reg_start_time_ampm)
    ? `${reg_start_time_hr}:${reg_start_time_min} ${reg_start_time_ampm}`
    : undefined;
  const registrationEndTime = (reg_end_time_hr && reg_end_time_min && reg_end_time_ampm)
    ? `${reg_end_time_hr}:${reg_end_time_min} ${reg_end_time_ampm}`
    : undefined;
  
  const departmentList = departments ? departments.split(',').map(d => d.trim()).filter(Boolean) : [];

  try {
    const updated = await updateEvent(eventId, {
      ...eventData, 
      time,
      departments: departmentList,
      registrationStartTime,
      registrationEndTime
    });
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
  standard: z.string().min(1, "Grade/Class is required"),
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
  const existingUser = users.find(u => u.email === email || (phoneNumber && u.phoneNumber === phoneNumber));
  if (existingUser) {
    return {
      success: false,
      message: 'A user with this email or phone number already exists.',
    };
  }
  
  const finalUniqueId = `U${Math.floor(100000 + Math.random() * 900000)}`;

  const newUser: User = {
    id: `usr-${Date.now()}`,
    uniqueId: finalUniqueId,
    name,
    eventId,
    email,
    phoneNumber,
    standard: otherData.standard,
    location: otherData.location || '',
    status: 'Approved', 
    paymentStatus: 'Paid',
    entered: false,
    department: '', // department is part of user now
  };

  await addUser(newUser);
  revalidatePath('/admin/users');
  revalidatePath('/admin');


  return {
    success: true,
    message: `Successfully added ${name}. Their ID is ${newUser.uniqueId}.`,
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
    department: z.string().optional(),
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

    for (const u of usersToInsert) {
        const newUser: User = {
            id: `usr-${Date.now()}-${u.name.replace(/\s/g, '')}`,
            uniqueId: u.uniqueId || `U${Math.floor(100000 + Math.random() * 900000)}`,
            name: u.name,
            email: u.email,
            phoneNumber: u.phoneNumber,
            standard: u.standard || 'N/A',
            department: u.department || 'N/A',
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
    return { success: false, message: 'Failed to process CSV file. Make sure it is formatted correctly with columns: name, location, phoneNumber, email, standard, department.' };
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
  firstName: z.string().min(2, "First name must be at least 2 characters.").regex(/^[a-zA-Z\s]+$/, 'First name can only contain letters and spaces.'),
  lastName: z.string().min(2, "Last name must be at least 2 characters.").regex(/^[a-zA-Z\s]+$/, 'Last name can only contain letters and spaces.'),
  phoneNumber: z.string().refine(val => /^[6-9]\d{9}$/.test(val), {
    message: "Invalid contact number. Please check your contact details. Number must be 10 digits and start with 6, 7, 8, or 9.",
  }),
  standard: z.string().min(1, "STD Name is required"),
  department: z.string().min(1, "Department is required"),
  email: z.string().email("A valid email is required").refine(val => val.endsWith('@gmail.com'), {
    message: "Only Gmail addresses are allowed."
  }).refine(val => !/^(test|asdf|dummy|abc|123)/.test(val.split('@')[0]), {
    message: "Please avoid using dummy or test email addresses."
  }),
  eventId: z.string().optional(),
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
  
  const { firstName, lastName, phoneNumber, standard, email, department, eventId } = validatedFields.data;
  const name = `${firstName} ${lastName}`;

  let events = await getEvents();
  if (events.length === 0) {
     return { success: false, message: "No events are available for registration." };
  }

  const activeEvent = eventId ? events.find(e => e.id === eventId) : events[0];

  if (!activeEvent) {
    return { success: false, message: "The selected event could not be found." };
  }
  
  const getAdminContact = async () => {
    const allAdmins = await getAdmins();
    const eventAdmin = allAdmins.find(a => a.id === activeEvent.adminId);
    return eventAdmin?.phoneNumber || activeEvent.contactInfo;
  }
  
  if (activeEvent.departments && activeEvent.departments.length > 0 && !activeEvent.departments.includes(department)) {
     return { success: false, message: "The selected department is not available for this event." };
  }

  const now = new Date();
  let isRegistrationOpen = true;

  if (activeEvent.registrationStartDate && activeEvent.registrationStartTime && activeEvent.registrationEndDate && activeEvent.registrationEndTime) {
    const startDate = parseDateTime(activeEvent.registrationStartDate, activeEvent.registrationStartTime);
    const endDate = parseDateTime(activeEvent.registrationEndDate, activeEvent.registrationEndTime);
    
    if (startDate && endDate) {
      if (now < startDate || now > endDate) {
        isRegistrationOpen = false;
      }
    } else if (startDate && !endDate) {
      // If only start date is specified, assume it's open indefinitely after start
      if (now < startDate) {
        isRegistrationOpen = false;
      }
    }
  } else {
      isRegistrationOpen = true;
  }
  

  if (!isRegistrationOpen) {
    const contactInfo = await getAdminContact();
    return { success: false, message: `Registration for this event is closed. Please contact the admin at `, contactInfo: contactInfo };
  }

  const users = await getUsers();
  const existingUser = users.find(u => u.email === email || (phoneNumber && u.phoneNumber === phoneNumber));
  if (existingUser) {
    const contactInfo = await getAdminContact();
    return { success: false, message: `Registration Failed. A user with this email or phone number already exists. Please contact the admin at `, contactInfo: contactInfo };
  }

  const uniqueId = `U${Math.floor(100000 + Math.random() * 900000)}`;

  const newUser: User = {
    id: `usr-${Date.now()}`,
    name,
    uniqueId,
    phoneNumber: phoneNumber,
    standard,
    department,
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
    message: 'Registration successful! Your unique ID is displayed below.'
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

    
