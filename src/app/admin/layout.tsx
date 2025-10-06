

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
  const { toast } = useToast();

  useEffect(() => {
    const adminId = localStorage.getItem('adminId');
    if (adminId) {
      getAdmins().then(admins => {
        const currentAdmin = admins.find(a => a.id === adminId);
        setAdmin(currentAdmin || null);
        if (!currentAdmin) {
          handleLogout();
        } else {
           // Check if another admin has triggered emergency lockdown
           const lockdownActive = sessionStorage.getItem('emergencyLockdownActive') === 'true';
           if (lockdownActive && currentAdmin.role !== 'EmergencyAdmin') {
               setIsLockdown(true);
               toast({
                   variant: 'destructive',
                   title: '🚨 Emergency Access Detected!',
                   description: 'System is temporarily locked for security reasons.',
               })
           }
        }
      });
    } else {
      router.replace('/login');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, pathname]);

  const handleLogout = () => {
    // If the emergency admin is logging out, release the lockdown
    if (admin?.role === 'EmergencyAdmin') {
      sessionStorage.removeItem('emergencyLockdownActive');
       toast({
          title: '✅ System Restored',
          description: 'Normal operations have been resumed for all admins.',
          className: 'bg-green-500/20 border-green-500 text-white',
        });
    }
    localStorage.removeItem('adminId');
    sessionStorage.removeItem('emergencyAdminId');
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
                <Link href="/admin/events">
                  <Calendar />
                  Events
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={isPageActive(pathname, '/admin/users')}>
                <Link href="/admin/users">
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
                <Link href="/admin/refunds">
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
         {isLockdown && (
            <div className="flex items-center justify-center gap-2 bg-destructive text-destructive-foreground p-2 animate-glow-border border-y-2 border-destructive">
                <AlertTriangle className="h-5 w-5" />
                <span className="font-bold text-sm">⚠️ EMERGENCY ACCESS ACTIVE — SYSTEM UNDER LOCKDOWN</span>
            </div>
          )}
          <fieldset disabled={isLockdown}>
             {children}
          </fieldset>
      </SidebarInset>
    </SidebarProvider>
  );
}
