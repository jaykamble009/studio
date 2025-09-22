export type AppEvent = {
  id: string;
  name: string;
  description: string;
  secretKey: string;
  registrationStatus: 'Open' | 'Closed';
  adminId: string;
  // Fields below are no longer required by latest prompt
  date?: string;
  time?: string;
  venue?: string;
  address?: string;
  contactInfo?: string;
  registrationStartDate?: string;
  registrationStartTime?: string;
  registrationEndDate?: string;
  registrationEndTime?: string;
  departments?: string[];
};

export type User = {
  id: string;
  name:string;
  uniqueId: string; // Pass ID
  standard: string;
  department: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  paymentStatus: 'Paid' | 'Unpaid';
  eventId: string;
  email?: string;
  phoneNumber?: string;
  whatsappNumber?: string;
  entered: boolean;
  entryTime?: string;
  exitTime?: string;
};

export type EntryLog = {
  id: string;
  userName: string;
  uniqueId: string; // Pass ID
  entryTime: string;
  exitTime?: string;
  eventId: string;
};

export type QrData = {
  userId: string;
  eventId?: string;
  secretKey?: string;
};

export type Admin = {
  id: string;
  name: string;
  password?: string; // Should be hashed in a real app
  role: 'SuperAdmin' | 'EventAdmin';
  phoneNumber?: string;
};
