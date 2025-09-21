'use client';

import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { registerUserAction } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, PartyPopper, Copy, Clock } from 'lucide-react';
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
import { getEvents, getAdmins } from '@/lib/data';
import { AppEvent, Admin } from '@/lib/definitions';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";


function SubmitButton({ disabled }: { disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending || disabled}>
      {pending ? 'Registering...' : 'Register'}
    </Button>
  );
}

function ValidationAlert({ message }: { message: string | null }) {
    if (!message) return null;
    return (
        <div className="relative -mb-2 mt-1 rounded-md bg-destructive/10 p-2 text-center text-xs text-destructive-foreground backdrop-blur-sm">
             <p className="font-semibold text-destructive text-shadow-sm">{message}</p>
        </div>
    )
}

export function RegistrationForm() {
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
  const [defaultAdminContact, setDefaultAdminContact] = useState<string | null>(null);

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
        } else if (eventsData.length > 0) {
            // If no events are open for registration, get contact for the first event in the list
            const admins = await getAdmins();
            const admin = admins.find(a => a.id === eventsData[0].adminId);
            setDefaultAdminContact(admin?.phoneNumber || eventsData[0].contactInfo);
        }
    });
  }, []);

  useEffect(() => {
    if (state?.success && state.uniqueId) {
      setUniqueId(state.uniqueId);
      const timer = setTimeout(() => {
        setUniqueId(null);
      }, 15000); // 15 seconds
      return () => clearTimeout(timer);
    }
  }, [state]);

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

    fieldSetter(value);

    if (value.length > 0 && value.length < 2) {
        errorSetter(minLengthError);
    } else if (!regex.test(value)) {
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
             <Alert className="bg-green-100 dark:bg-green-900/20 border-green-500 text-green-700 dark:text-green-400 [&>svg]:text-green-700 dark:[&>svg]:text-green-400">
                <PartyPopper className="h-4 w-4" />
                <AlertTitle className="font-bold">Registration Successful!</AlertTitle>
                <AlertDescription>
                    Your Unique ID is:
                    <div className="flex items-center justify-center gap-2 my-2">
                        <p className="font-bold text-2xl tracking-widest">{uniqueId}</p>
                        <Button variant="ghost" size="icon" onClick={handleCopy} className="h-8 w-8">
                            <Copy className="h-4 w-4"/>
                        </Button>
                    </div>
                    Please save this ID. You will need it to get your event pass. This will disappear in 15 seconds.
                </AlertDescription>
             </Alert>
             <Button asChild className="w-full">
                <Link href="/get-pass">
                    Proceed to Get Pass
                </Link>
             </Button>
        </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      {events.length === 0 && (
         <Alert variant="destructive" className="relative p-0.5 overflow-hidden rounded-lg animate-glow-border">
            <div className='bg-background p-4 rounded-[5px]'>
                <Clock className="h-4 w-4" />
                <AlertTitle>Registration Closed</AlertTitle>
                <AlertDescription className='animate-blink-text'>
                    There are no events currently open for registration. For inquiries, please contact the admin
                    {defaultAdminContact ? (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                             <a href={`tel:${defaultAdminContact}`} className="underline font-bold ml-1 text-green-500">{defaultAdminContact}</a>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Get Help</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    ): '...'}
                </AlertDescription>
            </div>
        </Alert>
      )}

      {events.length > 1 && (
        <div className="space-y-2">
          <Label htmlFor="eventId">Event</Label>
          <Select name="eventId" value={selectedEventId} onValueChange={setSelectedEventId} required>
            <SelectTrigger id="eventId">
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
            <Label htmlFor="firstName">First Name</Label>
            <ValidationAlert message={firstNameError} />
            <Input id="firstName" name="firstName" required onChange={(e) => handleNameChange(e, 'firstName')} value={firstName} />
            {state?.errors?.firstName && <p className="text-sm text-destructive">{state.errors.firstName}</p>}
        </div>
         <div className="space-y-2">
            <Label htmlFor="lastName">Last Name</Label>
            <ValidationAlert message={lastNameError} />
            <Input id="lastName" name="lastName" required onChange={(e) => handleNameChange(e, 'lastName')} value={lastName}/>
            {state?.errors?.lastName && <p className="text-sm text-destructive">{state.errors.lastName}</p>}
        </div>
      </div>
      
       <div className="space-y-2">
            <Label htmlFor="phoneNumber">Contact Number</Label>
            <ValidationAlert message={contactError} />
            <Input id="phoneNumber" name="phoneNumber" type="tel" maxLength={10} required onChange={handlePhoneNumberChange} value={phoneNumber} />
            {state?.errors?.phoneNumber && <p className="text-sm text-destructive">{state.errors.phoneNumber}</p>}
        </div>

       <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <ValidationAlert message={emailError} />
        <Input id="email" name="email" type="email" required onChange={handleEmailChange} value={email} />
        {state?.errors?.email && <p className="text-sm text-destructive">{state.errors.email}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
              <Label htmlFor="standard">STD Name</Label>
              <Select name="standard" required onValueChange={setStandard} value={standard}>
                  <SelectTrigger id="standard">
                      <SelectValue placeholder="Select STD Name" />
                  </SelectTrigger>
                  <SelectContent>
                      <SelectItem value="1FY">1FY</SelectItem>
                      <SelectItem value="2SY">2SY</SelectItem>
                      <SelectItem value="3TY">3TY</SelectItem>
                  </SelectContent>
              </Select>
              {state?.errors?.standard && <p className="text-sm text-destructive">{state.errors.standard}</p>}
          </div>
          <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Select name="department" required={!noDepartments} disabled={noDepartments} onValueChange={setDepartment} value={department}>
                  <SelectTrigger id="department">
                      <SelectValue placeholder={noDepartments ? "No departments" : "Select Department"} />
                  </SelectTrigger>
                  <SelectContent>
                      {selectedEvent?.departments?.map(dept => (
                          <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                      ))}
                  </SelectContent>
              </Select>
              {state?.errors?.department && <p className="text-sm text-destructive">{state.errors.department}</p>}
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
