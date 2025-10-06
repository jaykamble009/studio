

'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getRefunds, getAdmins } from '@/lib/data';
import { RefundRequest, Admin } from '@/lib/definitions';
import { useEffect, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { RefundDetailsDialog } from '@/components/admin/refund-details-dialog';

export default function RefundsPage() {
  const [refunds, setRefunds] = useState<RefundRequest[]>([]);
  const [currentAdmin, setCurrentAdmin] = useState<Admin | null>(null);

  useEffect(() => {
    const adminId = localStorage.getItem('adminId');
    if (adminId) {
      getAdmins().then(admins => setCurrentAdmin(admins.find(a => a.id === adminId) || null));
    }
  }, []);

  useEffect(() => {
    // Fetch refunds every time the component mounts or the admin changes, to get the latest data.
    // In a real-time app, this would be handled by a subscription.
    getRefunds().then(allRefunds => {
      // In a real app with more complex roles, you would filter refunds
      // based on whether the currentAdmin is the super admin or the event admin.
      // For now, we show all refunds to any logged-in admin.
      setRefunds(allRefunds.reverse());
    });
  }, [currentAdmin]); // Re-fetch when admin changes, or add a polling interval if needed

 const getStatusVariant = (status: RefundRequest['status']) => {
    switch (status) {
      case 'Pending':
      case 'Under Review':
        return 'secondary';
      case 'Approved':
        return 'default';
      case 'Paid':
        return 'success';
      case 'Rejected':
        return 'destructive';
      default:
        return 'outline';
    }
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-headline">Refund Requests</h2>
          <p className="text-muted-foreground">Manage and process user refund requests.</p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All Refund Requests</CardTitle>
          <CardDescription>A list of all refund requests for events you manage.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Event</TableHead>
                  <TableHead>Pass ID</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Requested At</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {refunds.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      No refund requests found.
                    </TableCell>
                  </TableRow>
                ) : (
                  refunds.map(req => (
                    <TableRow key={req.id}>
                      <TableCell>{req.userName || 'N/A'}</TableCell>
                      <TableCell>{req.eventName}</TableCell>
                      <TableCell>{req.passId}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusVariant(req.status)}>{req.status}</Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(req.requestedAt).toLocaleString()}
                      </TableCell>
                       <TableCell className="text-right">
                         <RefundDetailsDialog request={req}>
                           {/* This button will trigger the dialog */}
                         </RefundDetailsDialog>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
