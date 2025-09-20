import type { EntryLog } from '@/lib/definitions';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export function LogsTable({ logs }: { logs: EntryLog[] }) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User Name</TableHead>
            <TableHead>Unique ID</TableHead>
            <TableHead>Entry Time</TableHead>
            <TableHead>Exit Time</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="h-24 text-center">
                No entries logged yet.
              </TableCell>
            </TableRow>
          )}
          {logs.map((log) => (
            <TableRow key={log.id}>
              <TableCell className="font-medium">{log.userName}</TableCell>
              <TableCell>{log.uniqueId}</TableCell>
              <TableCell>
                {new Date(log.entryTime).toLocaleString('en-US')}
              </TableCell>
              <TableCell>{log.exitTime ? new Date(log.exitTime).toLocaleString('en-US') : 'N/A'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
