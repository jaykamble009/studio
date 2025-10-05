
'use client';
import { useActionState, useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { RefundRequest } from '@/lib/definitions';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { CheckCircle, XCircle } from 'lucide-react';
import { updateRefundStatusAction } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';

export function RefundDetailsDialog({ request, children }: { request: RefundRequest, children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectionInput, setShowRejectionInput] = useState(false);
  const { toast } = useToast();

  const [approveState, approveAction, isApprovePending] = useActionState(updateRefundStatusAction, null);
  const [rejectState, rejectAction, isRejectPending] = useActionState(updateRefundStatusAction, null);

  useEffect(() => {
    if (approveState?.success || rejectState?.success) {
      toast({
        title: 'Success',
        description: approveState?.message || rejectState?.message,
      });
      setOpen(false);
    } else if (approveState?.message || rejectState?.message) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: approveState?.message || rejectState?.message,
      });
    }
  }, [approveState, rejectState, toast]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">View Details</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Refund Request Details</DialogTitle>
          <DialogDescription>
            Review the user's refund request and take action.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-3 items-center gap-4">
            <Label className="text-right">User</Label>
            <p className="col-span-2 font-medium">{request.userName}</p>
          </div>
          <div className="grid grid-cols-3 items-center gap-4">
            <Label className="text-right">Event</Label>
            <p className="col-span-2">{request.eventName}</p>
          </div>
          <div className="grid grid-cols-3 items-center gap-4">
            <Label className="text-right">Pass ID</Label>
            <p className="col-span-2 font-mono">{request.passId}</p>
          </div>
          <div className="grid grid-cols-3 items-center gap-4">
            <Label className="text-right">Transaction ID</Label>
            <p className="col-span-2 font-mono">{request.transactionId}</p>
          </div>
          <div className="grid grid-cols-3 items-start gap-4">
            <Label className="text-right mt-2">Reason</Label>
            <p className="col-span-2 border p-2 rounded-md bg-muted text-sm">{request.reason}</p>
          </div>
           {request.status !== 'Pending' && (
             <div className="grid grid-cols-3 items-center gap-4">
              <Label className="text-right">Current Status</Label>
              <p className="col-span-2 font-semibold">{request.status}</p>
            </div>
           )}

            {showRejectionInput && (
                 <div className="space-y-2 pt-4 border-t">
                    <Label htmlFor="rejectionReason" className='text-destructive'>Reason for Rejection (Optional)</Label>
                    <Textarea 
                        id="rejectionReason" 
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="e.g., Request timed out, invalid transaction ID."
                    />
                 </div>
            )}
        </div>
        <DialogFooter>
          {request.status === 'Pending' ? (
            <>
              {!showRejectionInput ? (
                <>
                   <Button variant="outline" onClick={() => setShowRejectionInput(true)}>Reject</Button>
                   <form action={approveAction}>
                        <input type="hidden" name="refundId" value={request.id} />
                        <input type="hidden" name="status" value="Approved" />
                        <Button type="submit" disabled={isApprovePending}>
                            <CheckCircle className="mr-2 h-4 w-4" />
                            {isApprovePending ? 'Approving...' : 'Approve'}
                        </Button>
                   </form>
                </>
              ) : (
                <>
                    <Button variant="outline" onClick={() => setShowRejectionInput(false)}>Cancel</Button>
                    <form action={rejectAction}>
                        <input type="hidden" name="refundId" value={request.id} />
                        <input type="hidden" name="status" value="Rejected" />
                        <input type="hidden" name="rejectionReason" value={rejectionReason} />
                        <Button variant="destructive" type="submit" disabled={isRejectPending}>
                            <XCircle className="mr-2 h-4 w-4" />
                            {isRejectPending ? 'Rejecting...' : 'Confirm Rejection'}
                        </Button>
                    </form>
                </>
              )}
            </>
          ) : (
             <DialogClose asChild>
                <Button>Close</Button>
            </DialogClose>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
