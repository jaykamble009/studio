
'use client';

import { Ticket } from "lucide-react";
import { SidebarTrigger } from "../ui/sidebar";

export function MobileHeader() {
  return (
    <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 md:hidden">
        <SidebarTrigger />
        <div className="flex items-center gap-2">
            <Ticket className="w-6 h-6 text-primary" />
            <h1 className="text-lg font-headline font-semibold">EventPass</h1>
        </div>
    </header>
  )
}
