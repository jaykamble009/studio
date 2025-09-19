export type AppEvent = {
  id: string;
  name: string;
  date: string;
  venue: string;
  description: string;
  secretKey: string;
};

export type User = {
  id: string;
  name:string;
  rollNo: string;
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
  rollNo: string;
  entryTime: string;
  exitTime?: string;
  eventId: string;
};

export type QrData = {
  userId: string;
  eventId: string;
  secretKey: string;
};
