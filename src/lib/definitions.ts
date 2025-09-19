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
};

export type User = {
  id: string;
  name:string;
  rollNo: string; // This will be used as the Unique ID
  location: string;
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
  rollNo: string; // This is the Unique ID
  entryTime: string;
  exitTime?: string;
  eventId: string;
};

export type QrData = {
  userId: string;
  eventId?: string;
  secretKey?: string;
};
