'use client';

import type { User } from '@/lib/definitions';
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
import { Download, MoreHorizontal, Trash, Check, X, ThumbsUp, ThumbsDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import Link from 'next/link';
import { RemoveUserButton } from './remove-user-button';
import { updateUserStatusAction } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';

function StatusBadge({ status }: { status: User['status'] }) {
    const variant = {
        'Approved': 'default',
        'Pending': 'secondary',
        'Rejected': 'destructive',
    }[status]  as "default" | "secondary" | "destructive" | null | undefined;

    return <Badge variant={variant}>{status}</Badge>
}

function StatusActionButton({ userId, status }: { userId: string; status: 'Approved' | 'Rejected' }) {
    const { toast } = useToast();
    
    const handleClick = async () => {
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
        <Button size="sm" variant={isApprove ? "default" : "destructive"} onClick={handleClick} className="w-full justify-start">
            {isApprove ? <ThumbsUp className="mr-2 h-4 w-4" /> : <ThumbsDown className="mr-2 h-4 w-4" />}
            {status}
        </Button>
    );
}

export function UsersTable({ users }: { users: User[] }) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Unique ID</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
           {users.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="h-24 text-center">
                No users found.
              </TableCell>
            </TableRow>
          )}
          {users.map((user) => {
            return (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.name}</TableCell>
                <TableCell>{user.uniqueId}</TableCell>
                <TableCell>{user.phoneNumber || 'N/A'}</TableCell>
                <TableCell>{user.email || 'N/A'}</TableCell>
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
                       <DropdownMenuItem asChild>
                         <Link href={`/pass/${user.id}`} target="_blank" className="flex items-center cursor-pointer">
                            <Download className="mr-2 h-4 w-4" />
                            Download Pass
                         </Link>
                      </DropdownMenuItem>
                       {user.status === 'Pending' && (
                           <>
                            <DropdownMenuSeparator />
                             <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                               <StatusActionButton userId={user.id} status="Approved" />
                             </DropdownMenuItem>
                             <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                               <StatusActionButton userId={user.id} status="Rejected" />
                            </DropdownMenuItem>
                           </>
                       )}
                      <DropdownMenuSeparator />
                      <RemoveUserButton userId={user.id}>
                         <div className='relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm text-destructive outline-none transition-colors hover:bg-accent hover:text-destructive-foreground'>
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
