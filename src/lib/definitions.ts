export type AppEvent = {
  id: string;
  name: string;
  date: string;
  time: string;
  venue: string;
  address: string;
  contactInfo: string;
  description: string;
  secretKey: string;
  registrationStatus: 'Open' | 'Closed';
  registrationStartDate?: string;
  registrationStartTime?: string;
  registrationEndDate?: string;
  registrationEndTime?: string;
  adminId: string;
  departments?: string[];
};

export type User = {
  id: string;
  name:string;
  uniqueId: string;
  standard: string;
  department: string;
  location: string;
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
  uniqueId: string;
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
