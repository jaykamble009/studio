

'use client';

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import {
  LayoutDashboard,
  Users,
  Calendar,
  LogOut,
  Ticket,
  Clock,
  Shield,
  CircleDollarSign,
  Settings,
  History,
  ShieldAlert,
  AlertTriangle,
} from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { useEffect, useState } from 'react';
import { Admin } from '@/lib/definitions';
import { getAdmins } from '@/lib/data';
import { useRouter, usePathname } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { MobileHeader } from '@/components/admin/mobile-header';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { PartyPopper } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';


const isPageActive = (pathname: string, path: string) => {
  if (path === '/admin') {
      return pathname === path;
  }
  return pathname.startsWith(path);
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const [isLockdown, setIsLockdown] = useState(false);
  const [moduleStates, setModuleStates] = useState<Record<string, boolean>>({});
  const { toast } = useToast();

  useEffect(() => {
    const adminId = localStorage.getItem('adminId');
    if (adminId) {
      getAdmins().then(admins => {
        const currentAdmin = admins.find(a => a.id === adminId);
        setAdmin(currentAdmin || null);
        if (!currentAdmin) {
          handleLogout();
        }
      });
    } else {
      router.replace('/login');
    }
  }, [router, pathname]);


   useEffect(() => {
    const checkLockdownStatus = () => {
      const lockdownExpiresAt = localStorage.getItem('lockdownExpiresAt');
      const now = new Date().getTime();
      
      let manualLockdownActive = false;
      if (lockdownExpiresAt && now < parseInt(lockdownExpiresAt, 10)) {
        manualLockdownActive = true;
      } else if (lockdownExpiresAt) {
        localStorage.removeItem('lockdownExpiresAt');
      }

      const emergencySessionActive = sessionStorage.getItem('emergencyLockdownActive') === 'true';

      const lockdownActive = manualLockdownActive || emergencySessionActive;

      // Show toast only to non-emergency admins when lockdown becomes active
      if (lockdownActive && !isLockdown && admin?.role !== 'EmergencyAdmin') {
          toast({
              variant: 'destructive',
              title: '⚠️ System is now in Emergency Lockdown Mode.',
              description: 'All standard functions are disabled.',
          });
      }
      setIsLockdown(lockdownActive);
    };

    const checkModuleStatus = () => {
        const states = JSON.parse(localStorage.getItem('moduleStates') || '{}');
        setModuleStates(states);
    };

    checkLockdownStatus();
    checkModuleStatus();
    const interval = setInterval(() => {
        checkLockdownStatus();
        checkModuleStatus();
    }, 5000);
    return () => clearInterval(interval);

  }, [admin, toast, isLockdown]);

  const handleLogout = () => {
    if (admin?.role === 'EmergencyAdmin') {
      sessionStorage.removeItem('emergencyLockdownActive');
      sessionStorage.removeItem('emergencyAdminId');
      localStorage.removeItem('moduleStates'); // Clean up module states on logout
      toast({
          title: '✅ Emergency Session Ended',
          description: 'Normal operations have been resumed for all admins.',
          className: 'bg-green-500/20 border-green-500 text-white',
        });
    }
    localStorage.removeItem('adminId');
    router.replace('/login');
  };
  
  const getRoleBadgeVariant = (role: Admin['role']) => {
    switch (role) {
      case 'Admin':
        return 'destructive';
      case 'EmergencyAdmin':
        return 'destructive';
      case 'EventsManager':
        return 'secondary';
      default:
        return 'default';
    }
  }

  const isModuleDisabled = (moduleName: string): boolean => {
    // EmergencyAdmin is never disabled by module toggles
    if (admin?.role === 'EmergencyAdmin') return false;

    // Check for a system-wide lockdown first
    if (isLockdown) {
      // During lockdown, a module is only usable if the Emergency Admin
      // has explicitly enabled it. Otherwise, it defaults to disabled.
      return moduleStates[moduleName] !== true;
    }
    
    // If not in lockdown, the module is enabled by default
    return false;
  };


  // Determine if the entire fieldset should be disabled
  // This is a broader check. The most specific check should be if a particular page is disabled.
  const isFieldsetDisabled = isLockdown && admin?.role !== 'EmergencyAdmin';


  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
            <div className="flex items-center gap-2">
              <Ticket className="w-8 h-8 text-primary" />
              <h1 className="text-xl font-headline font-semibold">EventPass</h1>
            </div>
             {admin?.role === 'EmergencyAdmin' && (
                <div className="w-full p-1 rounded-full bg-destructive/20 text-center animate-pulse">
                    <span className="text-xs font-bold text-destructive-foreground">EMERGENCY ACCESS</span>
                </div>
            )}
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={isPageActive(pathname, '/admin')}>
                <Link href="/admin">
                  <LayoutDashboard />
                  Dashboard
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={isPageActive(pathname, '/admin/events')}>
                <Link href="/admin/events" aria-disabled={isModuleDisabled('EventsAdmin')}>
                  <Calendar />
                  Events
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={isPageActive(pathname, '/admin/users')}>
                <Link href="/admin/users" aria-disabled={isModuleDisabled('UserRegistration')}>
                  <Users />
                  Users
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={isPageActive(pathname, '/admin/logs')}>
                <Link href="/admin/logs">
                  <Clock />
                  Entry Logs
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={isPageActive(pathname, '/admin/refunds')}>
                <Link href="/admin/refunds" aria-disabled={isModuleDisabled('RefundSystem')}>
                  <CircleDollarSign />
                  Refunds
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             {admin?.role === 'Admin' && (
                <>
                   <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={isPageActive(pathname, '/admin/audit-log')}>
                        <Link href="/admin/audit-log">
                        <History />
                        Audit Log
                        </Link>
                    </SidebarMenuButton>
                    </SidebarMenuItem>
                  <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={isPageActive(pathname, '/admin/admins')}>
                      <Link href="/admin/admins">
                      <Shield />
                      Admins
                      </Link>
                  </SidebarMenuButton>
                  </SidebarMenuItem>
                   <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={isPageActive(pathname, '/admin/settings')}>
                        <Link href="/admin/settings">
                        <Settings />
                        Settings
                        </Link>
                    </SidebarMenuButton>
                    </SidebarMenuItem>
                </>
            )}
             {admin?.role === 'EmergencyAdmin' && (
               <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={isPageActive(pathname, '/emergency-access')} className={cn("bg-destructive/20 text-destructive-foreground hover:bg-destructive/30 animate-pulse")}>
                    <Link href="/emergency-access">
                    <ShieldAlert />
                    Emergency Access
                    </Link>
                </SidebarMenuButton>
                </SidebarMenuItem>
            )}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
           <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback>{admin?.id.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{admin?.id}</span>
                  {admin && <Badge variant={getRoleBadgeVariant(admin.role)} className="w-fit">{admin.role}</Badge>}
                </div>
              </div>
              <div className="flex items-center gap-1">
                 <ThemeToggle />
                 <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                          <LogOut />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure you want to log out?</AlertDialogTitle>
                        <AlertDialogDescription>
                          You will be redirected to the login page.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleLogout} variant="destructive">
                          Logout
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
              </div>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
         <MobileHeader />
         {isLockdown && admin?.role !== 'EmergencyAdmin' && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center justify-center gap-2 bg-destructive text-destructive-foreground p-2 animate-blink-bg-red">
                    <AlertTriangle className="h-5 w-5" />
                    <span className="font-bold text-sm tracking-wider">SECURITY LOCKDOWN ACTIVE</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Activate or deactivate system-wide lockdown.</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          )}
          <fieldset disabled={isFieldsetDisabled}>
             {children}
          </fieldset>
      </SidebarInset>
    </SidebarProvider>
  );
}
