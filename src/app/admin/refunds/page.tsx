
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CircleDollarSign } from 'lucide-react';

export default function RefundsPage() {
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
           <div className="flex flex-col items-center justify-center h-48 border border-dashed rounded-lg text-center p-4">
            <CircleDollarSign className="w-12 h-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground font-semibold">No refund requests found.</p>
            <p className="text-muted-foreground text-sm">This section will show refund requests from users.</p>
         </div>
        </CardContent>
      </Card>
    </div>
  );
}
