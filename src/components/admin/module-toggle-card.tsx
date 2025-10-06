
'use client';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';
import { cn } from '@/lib/utils';

export function ModuleToggleCard({ moduleName, label, icon }: { moduleName: string, label: string, icon: React.ReactNode }) {
  const [isEnabled, setIsEnabled] = useState(true);

  useEffect(() => {
    // Load initial state from localStorage
    const moduleStates = JSON.parse(localStorage.getItem('moduleStates') || '{}');
    setIsEnabled(moduleStates[moduleName] !== false); // Default to true if not set
  }, [moduleName]);

  const handleToggle = (checked: boolean) => {
    setIsEnabled(checked);
    const moduleStates = JSON.parse(localStorage.getItem('moduleStates') || '{}');
    moduleStates[moduleName] = checked;
    localStorage.setItem('moduleStates', JSON.stringify(moduleStates));
  };

  return (
    <Card className={cn("transition-all", isEnabled ? "bg-card" : "bg-muted/50")}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
           {icon} {label}
        </CardTitle>
        <Switch
          id={`module-toggle-${moduleName}`}
          checked={isEnabled}
          onCheckedChange={handleToggle}
          aria-label={`Toggle ${label} module`}
        />
      </CardHeader>
      <CardContent>
         <Label htmlFor={`module-toggle-${moduleName}`} className={cn("text-xs", isEnabled ? "text-green-500" : "text-destructive")}>
            {isEnabled ? 'Enabled' : 'Disabled'}
        </Label>
        <p className="text-xs text-muted-foreground">
          {isEnabled ? 'Admins can access this module.' : 'Access is restricted for all admins.'}
        </p>
      </CardContent>
    </Card>
  );
}
