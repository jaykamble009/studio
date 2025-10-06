
import type { AuditLog, Admin } from '@/lib/definitions';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';

export function AuditLogTable({ logs, admins }: { logs: AuditLog[], admins: Admin[] }) {

  const getAdminName = (adminId: string) => {
    const admin = admins.find(a => a.id === adminId);
    return admin ? admin.name : adminId;
  };

  const getActionVariant = (action: AuditLog['action']): 'default' | 'destructive' | 'secondary' => {
    switch (action) {
      case 'CREATE':
        return 'default';
      case 'UPDATE':
      case 'STATUS_CHANGE':
        return 'secondary';
      case 'DELETE':
        return 'destructive';
      default:
        return 'secondary';
    }
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Action</TableHead>
            <TableHead>Entity</TableHead>
            <TableHead>Details</TableHead>
            <TableHead>Admin</TableHead>
            <TableHead>Timestamp</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="h-24 text-center">
                No audit logs found.
              </TableCell>
            </TableRow>
          ) : (
            logs.map((log) => (
              <TableRow key={log.id}>
                <TableCell>
                  <Badge variant={getActionVariant(log.action)}>{log.action.replace('_', ' ')}</Badge>
                </TableCell>
                <TableCell>
                  <div className="font-medium">{log.entityType}</div>
                  <div className="text-xs text-muted-foreground">{log.entityId}</div>
                </TableCell>
                <TableCell>{log.details}</TableCell>
                <TableCell>{getAdminName(log.adminId)}</TableCell>
                <TableCell>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        {new Date(log.timestamp).toLocaleDateString()}
                      </TooltipTrigger>
                      <TooltipContent>
                        {new Date(log.timestamp).toLocaleString()}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
