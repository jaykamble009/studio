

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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ThemeProvider } from 'next-themes';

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
  const { toast } = useToast();
  const [isLockdown, setIsLockdown] = useState(false);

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
      const lockdownActive = localStorage.getItem('systemLockdownActive') === 'true';
      if (lockdownActive !== isLockdown) {
          setIsLockdown(lockdownActive);
          if (admin && admin.role !== 'Admin') {
            toast({
              variant: lockdownActive ? 'destructive' : 'default',
              title: lockdownActive ? 'System Lockdown Activated' : 'System Lockdown Deactivated',
              description: lockdownActive ? 'All standard functions are temporarily disabled.' : 'System functions have been restored.',
              duration: 5000,
            });
          }
      }
    };
    checkLockdownStatus();
    const interval = setInterval(checkLockdownStatus, 2000); // Check every 2 seconds
    return () => clearInterval(interval);

  }, [admin, toast, isLockdown]);

  const handleLogout = () => {
    localStorage.removeItem('adminId');
    router.replace('/login');
  };
  
  const getRoleBadgeVariant = (role: Admin['role']) => {
    switch (role) {
      case 'Admin':
        return 'destructive';
      case 'EventsManager':
        return 'secondary';
      default:
        return 'default';
    }
  }

  // Fieldset should be disabled if lockdown is on, UNLESS you are the main admin on the settings page.
  const isFieldsetDisabled = isLockdown && (admin?.role !== 'Admin' || pathname !== '/admin/settings');
  // Banner should be shown if lockdown is on, UNLESS you are the main admin on the settings page.
  const showLockdownBanner = isLockdown && (admin?.role !== 'Admin' || pathname !== '/admin/settings');


  return (
    <>
      <div className='flex-grow flex'>
        <SidebarProvider>
          <Sidebar>
            <SidebarHeader>
                <div className="flex items-center gap-2">
                  <Ticket className="w-8 h-8 text-primary" />
                  <h1 className="text-xl font-headline font-semibold">EventPass</h1>
                </div>
            </SidebarHeader>
            <SidebarContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={isPageActive(pathname, '/admin')} aria-disabled={isLockdown}>
                    <Link href="/admin">
                      <LayoutDashboard />
                      Dashboard
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={isPageActive(pathname, '/admin/events')} aria-disabled={isLockdown}>
                    <Link href="/admin/events">
                      <Calendar />
                      Events
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={isPageActive(pathname, '/admin/users')} aria-disabled={isLockdown}>
                    <Link href="/admin/users">
                      <Users />
                      Users
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={isPageActive(pathname, '/admin/logs')} aria-disabled={isLockdown}>
                    <Link href="/admin/logs">
                      <Clock />
                      Entry Logs
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={isPageActive(pathname, '/admin/refunds')} aria-disabled={isLockdown}>
                    <Link href="/admin/refunds">
                      <CircleDollarSign />
                      Refunds
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                {admin?.role === 'Admin' && (
                    <>
                      <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={isPageActive(pathname, '/admin/audit-log')} aria-disabled={isLockdown}>
                            <Link href="/admin/audit-log">
                            <History />
                            Audit Log
                            </Link>
                        </SidebarMenuButton>
                        </SidebarMenuItem>
                      <SidebarMenuItem>
                      <SidebarMenuButton asChild isActive={isPageActive(pathname, '/admin/admins')} aria-disabled={isLockdown}>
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
              {showLockdownBanner && (
                <TooltipProvider>
                  <div className="sticky top-0 z-40 bg-destructive text-destructive-foreground p-2 text-center text-sm font-bold animate-blink-bg-red flex items-center justify-center gap-2">
                    <Tooltip>
                        <TooltipTrigger>
                            <AlertTriangle className="h-5 w-5" />
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Activate or deactivate system-wide lockdown.</p>
                        </TooltipContent>
                    </Tooltip>
                    SECURITY LOCKDOWN ACTIVE
                  </div>
                </TooltipProvider>
              )}
              <fieldset disabled={isFieldsetDisabled}>
                {children}
              </fieldset>
          </SidebarInset>
        </SidebarProvider>
      </div>
    </>
  );
}
