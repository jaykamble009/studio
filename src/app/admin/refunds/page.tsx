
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
import { Button } from '@/components/ui/button';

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
    if (currentAdmin) {
      getRefunds().then(allRefunds => {
        // Here you would filter based on admin role and event assignment
        // For now, we show all refunds to any admin
        setRefunds(allRefunds);
      });
    }
  }, [currentAdmin]);

  const getStatusVariant = (status: RefundRequest['status']) => {
    switch (status) {
      case 'Pending': return 'secondary';
      case 'Approved': return 'default';
      case 'Rejected': return 'destructive';
      default: return 'outline';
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
                        <Button variant="outline" size="sm">View Details</Button>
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
