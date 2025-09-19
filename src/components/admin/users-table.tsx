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
import { Download, Share2, MoreHorizontal, Trash } from 'lucide-react';
import QRCode from 'qrcode.react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import Link from 'next/link';
import { SharePassDialog } from './share-pass-dialog';
import { RemoveUserButton } from './remove-user-button';

export function UsersTable({ users }: { users: User[] }) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Unique ID</TableHead>
            <TableHead>Contact Number</TableHead>
            <TableHead>Payment</TableHead>
            <TableHead>QR Code</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => {
            const qrData = JSON.stringify({
              userId: user.id,
              eventId: user.eventId,
              secretKey: 'supersecretkey123', // From event data in real app
            });
            return (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.name}</TableCell>
                <TableCell>{user.rollNo}</TableCell>
                <TableCell>{user.phoneNumber || 'N/A'}</TableCell>
                <TableCell>
                  <Badge variant={user.paymentStatus === 'Paid' ? 'default' : 'destructive'}>
                    {user.paymentStatus}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="bg-white p-1 inline-block rounded-md border">
                    <QRCode value={qrData} size={64} />
                  </div>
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
                         <Link href={`/admin/users/${user.id}/pass`} className="flex items-center cursor-pointer">
                            <Download className="mr-2 h-4 w-4" />
                            Download Pass
                         </Link>
                      </DropdownMenuItem>
                       <SharePassDialog user={user}>
                        <div className='relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent'>
                           <Share2 className="mr-2 h-4 w-4" />
                            Share
                        </div>
                      </SharePassDialog>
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
