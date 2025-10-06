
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
import { Separator } from '../ui/separator';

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

  const DetailRow = ({ label, value, isAmount }: { label: string, value?: string | number | null, isAmount?: boolean }) => (
    <div className="grid grid-cols-3 items-center gap-4">
      <Label className="text-right text-muted-foreground">{label}</Label>
      <p className="col-span-2 font-medium break-words">{isAmount ? `₹${value}` : value || 'N/A'}</p>
    </div>
  );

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
        <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
          <h4 className="text-sm font-semibold text-muted-foreground">User & Event Info</h4>
          <DetailRow label="User Name" value={request.fullName} />
          <DetailRow label="Email/Mobile" value={request.emailOrPhone} />
          <DetailRow label="Event Name" value={request.eventName} />
          <DetailRow label="Pass ID" value={request.passId} />
          <Separator />
          <h4 className="text-sm font-semibold text-muted-foreground">Payment & Refund Details</h4>
          <DetailRow label="Payment Method" value={request.paymentMethod} />
          <DetailRow label="Transaction ID" value={request.transactionId} />
          <DetailRow label="Payer UPI/Account" value={request.upiIdOrAccount} />
          <DetailRow label="Payment Date" value={request.paymentDate ? new Date(request.paymentDate).toLocaleDateString() : 'N/A'} />
          <DetailRow label="Amount Paid" value={request.amountPaid} isAmount />
          <DetailRow label="Refund Charge" value={request.refundCharge} isAmount />
          <DetailRow label="Final Refund" value={request.finalRefundAmount} isAmount />
           <Separator />
           <div className="grid grid-cols-3 items-start gap-4">
            <Label className="text-right text-muted-foreground mt-2">Reason</Label>
            <p className="col-span-2 border p-2 rounded-md bg-muted text-sm">{request.reason}</p>
          </div>
           {request.status !== 'Pending' && (
             <DetailRow label="Current Status" value={request.status} />
           )}
            {request.status === 'Rejected' && request.rejectionReason && (
              <div className="grid grid-cols-3 items-start gap-4">
                <Label className="text-right text-destructive mt-2">Rejection Reason</Label>
                <p className="col-span-2 border border-destructive/50 p-2 rounded-md bg-destructive/10 text-sm text-destructive-foreground">{request.rejectionReason}</p>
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
                            {isApprovePending ? 'Approving...' : 'Approve Refund'}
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
