'use client';

import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { registerUserAction } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, PartyPopper, Copy, Clock, ArrowLeft } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAdmins, getEvents } from '@/lib/data';
import { Admin, AppEvent } from '@/lib/definitions';
import { cn } from '@/lib/utils';


function SubmitButton({ disabled }: { disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className={cn("w-full transition-all duration-300", disabled ? 'btn-disabled' : 'btn-accent hover:scale-105')} disabled={pending || disabled}>
      {pending ? 'Registering...' : 'Register'}
    </Button>
  );
}

function ValidationAlert({ message }: { message: string | null }) {
    if (!message) return null;
    return (
      <div className="relative mt-1 rounded-md bg-destructive/10 p-2 text-center text-xs backdrop-blur-sm">
        <p className="font-semibold text-destructive text-shadow-sm">{message}</p>
      </div>
    )
}

export function RegistrationForm({ onBack }: { onBack?: () => void }) {
  const [state, formAction] = useActionState(registerUserAction, null);
  const [uniqueId, setUniqueId] = useState<string | null>(null);
  const [contactError, setContactError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [firstNameError, setFirstNameError] = useState<string | null>(null);
  const [lastNameError, setLastNameError] = useState<string | null>(null);
  const { toast } = useToast();
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [allEvents, setAllEvents] = useState<AppEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string | undefined>();
  const [standard, setStandard] = useState('');
  const [department, setDepartment] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [adminContact, setAdminContact] = useState<string | null>(null);

  useEffect(() => {
     getEvents().then(async (eventsData) => {
        setAllEvents(eventsData);
        const availableEvents = eventsData.filter(event => {
            if (!event.registrationStartDate || !event.registrationStartTime || !event.registrationEndDate || !event.registrationEndTime) {
                return true; // No dates set, so it's open
            }
            try {
                const now = new Date();
                const startDate = new Date(`${event.registrationStartDate} ${event.registrationStartTime}`);
                const endDate = new Date(`${event.registrationEndDate} ${event.registrationEndTime}`);
                return now >= startDate && now <= endDate;
            } catch(e) {
                return true; // if dates are invalid, assume it's open
            }
        });
        setEvents(availableEvents);
        if (availableEvents.length > 0) {
            setSelectedEventId(availableEvents[0].id);
        }
    });
  }, []);

  useEffect(() => {
    if (state?.success && state.uniqueId) {
      setUniqueId(state.uniqueId);
      localStorage.setItem('registrationComplete', 'true');
      const timer = setTimeout(() => {
        setUniqueId(null);
        if (onBack) onBack(); // Close the dialog
        window.location.reload(); // Refresh the main page to show the Get Pass button
      }, 5000); // 5 seconds
      return () => clearTimeout(timer);
    }
  }, [state, onBack]);

  useEffect(() => {
    const fetchAdminContact = async () => {
        const activeEvent = allEvents[0];
        if (activeEvent?.adminId) {
            const allAdmins = await getAdmins();
            const eventAdmin = allAdmins.find((a: Admin) => a.id === activeEvent.adminId);
            setAdminContact(eventAdmin?.phoneNumber || activeEvent.contactInfo || null);
        }
    };
    if (events.length === 0 && allEvents.length > 0) {
        fetchAdminContact();
    }
  }, [events, allEvents]);

  const handleCopy = () => {
    if (uniqueId) {
        navigator.clipboard.writeText(uniqueId).then(() => {
            toast({
                title: "Copied!",
                description: "Your Unique ID has been copied to the clipboard.",
            });
        });
    }
  };

 const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    setPhoneNumber(value);

    if (value.length > 0 && !/^[6-9]/.test(value)) {
      setContactError("Invalid contact number. Must start with 6, 7, 8, or 9.");
    } else if (value.length > 0 && value.length !== 10) {
      setContactError("Invalid contact number. Must be 10 digits.");
    } else {
      setContactError(null);
    }
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toLowerCase();
    setEmail(value);
    const gmailRegex = /@gmail\.com$/;
    const dummyPatterns = /^(test|asdf|dummy|abc|123|qwert)/;

    if (value.length > 0) {
        if (!gmailRegex.test(value)) {
            setEmailError("Please enter a valid Gmail address.");
        } else if (dummyPatterns.test(value.split('@')[0])) {
            setEmailError("Please avoid using dummy or test email addresses.");
        } else if (value.split('@')[0].length < 4) {
             setEmailError("Username must be at least 4 characters long.");
        } else {
            setEmailError(null);
        }
    } else {
        setEmailError(null);
    }
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>, field: 'firstName' | 'lastName') => {
    const value = e.target.value;
    const capitalizedValue = value.charAt(0).toUpperCase() + value.slice(1);
    const regex = /^[a-zA-Z\s]*$/;
    let errorSetter;
    let fieldSetter: (value: string) => void;
    let minLengthError;
    let invalidCharError = "Only letters and spaces are allowed.";

    if (field === 'firstName') {
        errorSetter = setFirstNameError;
        fieldSetter = setFirstName;
        minLengthError = "First name must be at least 2 characters.";
    } else {
        errorSetter = setLastNameError;
        fieldSetter = setLastName;
        minLengthError = "Last name must be at least 2 characters.";
    }

    fieldSetter(capitalizedValue);

    if (capitalizedValue.length > 0 && capitalizedValue.length < 2) {
        errorSetter(minLengthError);
    } else if (!regex.test(capitalizedValue)) {
        errorSetter(invalidCharError);
    } else {
        errorSetter(null);
    }
  };
  
  const selectedEvent = events.find(event => event.id === selectedEventId);
  const noDepartments = selectedEvent && (!selectedEvent.departments || selectedEvent.departments.length === 0);
  
  const isFormInvalid = 
    !!firstNameError || 
    !!lastNameError || 
    !!contactError || 
    !!emailError || 
    !firstName ||
    firstName.length < 2 ||
    !lastName ||
    lastName.length < 2 ||
    phoneNumber.length !== 10 ||
    !email ||
    !standard || 
    (selectedEvent?.departments && selectedEvent.departments.length > 0 && !department) || 
    events.length === 0;


  if (uniqueId) {
    return (
        <div className="space-y-4 text-center">
             <Alert className="bg-green-500/20 border-green-500 text-white">
                <PartyPopper className="h-4 w-4" />
                <AlertTitle className="font-bold">Registration Successful!</AlertTitle>
                <AlertDescription>
                    Your Unique ID is:
                    <div className="flex items-center justify-center gap-2 my-2">
                        <p className="font-bold text-2xl tracking-widest">{uniqueId}</p>
                        <Button variant="ghost" size="icon" onClick={handleCopy} className="h-8 w-8 text-white">
                            <Copy className="h-4 w-4"/>
                        </Button>
                    </div>
                    Please save this ID. You will need it to get your event pass.
                </AlertDescription>
             </Alert>
        </div>
    );
  }

  return (
    <form action={formAction} className="space-y-3">
      {onBack && (
        <Button
          variant="ghost"
          onClick={onBack}
          className="absolute top-4 left-4 text-white hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
      )}

      {events.length === 0 && allEvents.length > 0 && (
        <Alert variant="destructive" className="bg-red-500/10 border-2 border-red-500/50 text-white/90 text-center p-4 space-y-2 animate-glow-border">
          <AlertTitle className="text-xl font-bold uppercase tracking-wider text-shadow-lg animate-glow-text">Registration Closed</AlertTitle>
          <AlertDescription className="text-white/80">
            There are no events currently open for registration. For inquiries, please contact the admin.
          </AlertDescription>
          {adminContact && (
            <a href={`tel:${adminContact}`} className="block text-sky-blue text-lg font-bold tracking-widest animate-glow-text hover:scale-105 transition-transform duration-300">
                {adminContact}
            </a>
          )}
        </Alert>
      )}

      {events.length > 1 && (
        <div className="space-y-1">
          <Label htmlFor="eventId">Event</Label>
          <Select name="eventId" value={selectedEventId} onValueChange={setSelectedEventId} required>
            <SelectTrigger id="eventId" className="form-field">
              <SelectValue placeholder="Select an event" />
            </SelectTrigger>
            <SelectContent>
              {events.map(event => (
                <SelectItem key={event.id} value={event.id}>
                  {event.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      {events.length === 1 && selectedEventId && (
        <input type="hidden" name="eventId" value={selectedEventId} />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="space-y-1">
            <Label htmlFor="firstName">First Name</Label>
            <ValidationAlert message={firstNameError} />
            <Input id="firstName" name="firstName" required onChange={(e) => handleNameChange(e, 'firstName')} value={firstName} className="form-field"/>
            {state?.errors?.firstName && <p className="text-xs text-destructive">{state.errors.firstName}</p>}
        </div>
         <div className="space-y-1">
            <Label htmlFor="lastName">Last Name</Label>
            <ValidationAlert message={lastNameError} />
            <Input id="lastName" name="lastName" required onChange={(e) => handleNameChange(e, 'lastName')} value={lastName} className="form-field"/>
            {state?.errors?.lastName && <p className="text-xs text-destructive">{state.errors.lastName}</p>}
        </div>
      </div>
      
       <div className="space-y-1">
            <Label htmlFor="phoneNumber">Contact Number</Label>
            <ValidationAlert message={contactError} />
            <Input id="phoneNumber" name="phoneNumber" type="tel" maxLength={10} required onChange={handlePhoneNumberChange} value={phoneNumber} className="form-field"/>
            {state?.errors?.phoneNumber && <p className="text-sm text-destructive">{state.errors.phoneNumber}</p>}
        </div>

       <div className="space-y-1">
        <Label htmlFor="email">Email</Label>
        <ValidationAlert message={emailError} />
        <Input id="email" name="email" type="email" required onChange={handleEmailChange} value={email} className="form-field"/>
        {state?.errors?.email && <p className="text-sm text-destructive">{state.errors.email}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1">
              <Label htmlFor="standard">STD Name</Label>
              <Select name="standard" required onValueChange={setStandard} value={standard}>
                  <SelectTrigger id="standard" className="form-field">
                      <SelectValue placeholder="Select STD Name" />
                  </SelectTrigger>
                  <SelectContent>
                      <SelectItem value="1FY">1FY</SelectItem>
                      <SelectItem value="2SY">2SY</SelectItem>
                      <SelectItem value="3TY">3TY</SelectItem>
                  </SelectContent>
              </Select>
              {state?.errors?.standard && <p className="text-xs text-destructive">{state.errors.standard}</p>}
          </div>
          <div className="space-y-1">
              <Label htmlFor="department">Department</Label>
              <Select name="department" required={!noDepartments} disabled={noDepartments} onValueChange={setDepartment} value={department}>
                  <SelectTrigger id="department" className="form-field">
                      <SelectValue placeholder={noDepartments ? "No departments" : "Select Department"} />
                  </SelectTrigger>
                  <SelectContent>
                      {selectedEvent?.departments?.map(dept => (
                          <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                      ))}
                  </SelectContent>
              </Select>
              {state?.errors?.department && <p className="text-xs text-destructive">{state.errors.department}</p>}
          </div>
      </div>
      
      {state?.message && !state.success && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Registration Failed</AlertTitle>
          <AlertDescription>
            {state.message}
            {state.contactInfo && <a href={`tel:${state.contactInfo}`} className="underline font-bold ml-1">{state.contactInfo}</a>}
            </AlertDescription>
        </Alert>
      )}

      <SubmitButton disabled={isFormInvalid} />
    </form>
  );
}
