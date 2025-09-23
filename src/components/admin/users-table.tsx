'use client';

import type { User, AppEvent, Admin } from '@/lib/definitions';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Trash, ThumbsUp, ThumbsDown, Share2, Eye } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu';
import { RemoveUserButton } from './remove-user-button';
import { updateUserStatusAction } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { SharePassDialog } from './share-pass-dialog';
import Link from 'next/link';
import { cn } from '@/lib/utils';

function StatusBadge({ status }: { status: User['status'] }) {
    const variant = {
        'Approved': 'default',
        'Pending': 'secondary',
        'Rejected': 'destructive',
    }[status]  as "default" | "secondary" | "destructive" | null | undefined;

    return <Badge variant={variant}>{status}</Badge>
}

function StatusActionButton({ userId, status, disabled }: { userId: string; status: 'Approved' | 'Rejected', disabled?: boolean }) {
    const { toast } = useToast();
    
    const handleClick = async () => {
        if(disabled) return;
        const result = await updateUserStatusAction(userId, status);
        if (result.success) {
            toast({
                title: 'Success',
                description: result.message,
            });
        } else {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: result.message,
            });
        }
    };
    
    const isApprove = status === 'Approved';

    return (
        <DropdownMenuItem 
            onSelect={(e) => {
                e.preventDefault();
                handleClick();
            }} 
            className={cn("flex items-center cursor-pointer", disabled && "cursor-not-allowed text-muted-foreground")}
            disabled={disabled}
        >
            {isApprove ? <ThumbsUp className="mr-2 h-4 w-4" /> : <ThumbsDown className="mr-2 h-4 w-4" />}
            {status}
        </DropdownMenuItem>
    );
}

export function UsersTable({ users, events, admins, currentAdmin }: { users: User[], events: AppEvent[], admins: Admin[], currentAdmin: Admin | null }) {
  
  const getUserEventAndAdmin = (user: User) => {
    const event = events.find(e => e.id === user.eventId);
    if (!event) return { event: null, admin: null };
    const admin = admins.find(a => a.id === event.adminId);
    return { event, admin };
  };

  const isSuperAdmin = currentAdmin?.role === 'SuperAdmin';


  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Unique ID</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
           {users.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="h-24 text-center">
                No users found.
              </TableCell>
            </TableRow>
          )}
          {users.map((user) => {
            const { event } = getUserEventAndAdmin(user);
            const canManageUser = isSuperAdmin || currentAdmin?.id === event?.adminId;

            return (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.name}</TableCell>
                <TableCell>{user.uniqueId}</TableCell>
                <TableCell>{user.phoneNumber || 'N/A'}</TableCell>
                <TableCell>
                  <StatusBadge status={user.status} />
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                       <DropdownMenuLabel>Actions</DropdownMenuLabel>
                       {user.status === 'Approved' && (
                         <DropdownMenuItem asChild>
                           <Link href={`/admin/users/${user.id}/pass`} className="flex items-center">
                            <Eye className="mr-2 h-4 w-4" />
                            View Pass
                           </Link>
                         </DropdownMenuItem>
                       )}
                       {user.status === 'Pending' && (
                           <>
                             <StatusActionButton userId={user.id} status="Approved" disabled={!canManageUser} />
                             <StatusActionButton userId={user.id} status="Rejected" disabled={!canManageUser} />
                           </>
                       )}
                        {user.status === 'Approved' && (
                            <SharePassDialog user={user}>
                                <div className={cn(
                                    "relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground",
                                    !canManageUser && "cursor-not-allowed text-muted-foreground hover:bg-transparent"
                                )}>
                                    <Share2 className="mr-2 h-4 w-4" />
                                    Share
                                </div>
                            </SharePassDialog>
                        )}
                      <DropdownMenuSeparator />
                      <RemoveUserButton userId={user.id} disabled={!canManageUser}>
                         <div className={cn(
                            'relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm text-destructive outline-none transition-colors hover:bg-accent hover:text-destructive-foreground',
                             !canManageUser && "cursor-not-allowed text-muted-foreground hover:bg-transparent hover:text-muted-foreground"
                         )}>
                           <Trash className="mr-2 h-4 w-4" />
                           Remove
                        </div>
                      </RemoveUserButton>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
