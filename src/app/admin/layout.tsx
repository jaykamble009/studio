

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
    const checkModuleStatus = () => {
        const states = JSON.parse(localStorage.getItem('moduleStates') || '{}');
        setModuleStates(states);
    };

    checkModuleStatus();
    const interval = setInterval(() => {
        checkModuleStatus();
    }, 5000);
    return () => clearInterval(interval);

  }, [admin, toast]);

  const handleLogout = () => {
    localStorage.removeItem('adminId');
    localStorage.removeItem('moduleStates');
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

  const isModuleDisabled = (moduleName: string): boolean => {
    if (admin?.role === 'Admin') return false;

    // A module is disabled for non-admins if its state is explicitly set to false.
    // If a module state is not present, it defaults to enabled.
    return moduleStates[moduleName] === false;
  };

  const isFieldsetDisabled = admin?.role !== 'Admin' && Object.values(moduleStates).some(state => state === false);


  return (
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
          <fieldset disabled={isFieldsetDisabled}>
             {children}
          </fieldset>
      </SidebarInset>
    </SidebarProvider>
  );
}
