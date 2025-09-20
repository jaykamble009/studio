export type AppEvent = {
  id: string;
  name: string; // Now represents Deadline Name
  date: string; // The deadline date
  time: string; // The deadline time
  description: string;
  // Fields below are no longer relevant to the deadline app but kept to avoid breaking changes if not removed elsewhere
  venue: string;
  address: string;
  contactInfo: string;
  secretKey: string;
  registrationStartDate?: string;
  registrationStartTime?: string;
  registrationEndDate?: string;
  registrationEndTime?: string;
};

export type User = {
  id: string;
  name:string;
  uniqueId: string; // Student ID
  standard: string; // Grade / Class
  location: string;
  status: 'Pending' | 'Approved' | 'Rejected'; // Submission status
  paymentStatus: 'Paid' | 'Unpaid'; // Not relevant, but kept
  eventId: string; // Corresponds to Deadline ID
  email?: string;
  phoneNumber?: string;
  whatsappNumber?: string;
  entered: boolean; // Can be used for 'Submitted' flag
  entryTime?: string; // Submission timestamp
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
