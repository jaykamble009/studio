
export type AppEvent = {
  id: string;
  name: string;
  description: string;
  secretKey: string;
  registrationStatus: 'Open' | 'Closed';
  adminId: string;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  venue?: string;
  address?: string;
  contactInfo?: string;
  registrationStartDate?: string;
  registrationStartTime?: string;
  registrationEndDate?: string;
  registrationEndTime?: string;
  departments?: string[];
  eventType?: 'Free' | 'Paid';
  eventFee?: number;
  upiId?: string;
  payeeName?: string;
};

export type User = {
  id: string;
  name:string;
  uniqueId: string; // Pass ID
  standard: string;
  department: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  paymentStatus: 'Paid' | 'Unpaid' | 'Pending';
  eventId: string;
  email?: string;
  phoneNumber?: string;
  whatsappNumber?: string;
  entered: boolean;
  entryTime?: string;
  exitTime?: string;
  transactionId?: string;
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
  role: 'Admin' | 'EventsManager';
  phoneNumber?: string;
};

export type RefundRequest = {
  id: string;
  eventId: string;
  passId: string;
  eventName: string;
  transactionId: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  requestedAt: string;
  userId?: string; // The ID of the user who requested the refund
  userName?: string;
};
