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
  registrationStartDate?: string;
  registrationStartTime?: string;
  registrationEndDate?: string;
  registrationEndTime?: string;
};

export type User = {
  id: string;
  name:string;
  uniqueId: string;
  standard: string; // Year
  location: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  paymentStatus: 'Paid' | 'Unpaid';
  eventId: string;
  email?: string;
  phoneNumber?: string; // This will be used as Contact Number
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
