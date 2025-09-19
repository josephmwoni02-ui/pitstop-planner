'use client';

import React from 'react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, Bell } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';

interface PlannerHeaderProps {
  notificationsEnabled: boolean;
  setNotificationsEnabled: (enabled: boolean) => void;
}

export function PlannerHeader({ notificationsEnabled, setNotificationsEnabled }: PlannerHeaderProps) {
  const { toast } = useToast();

  const handleNotificationsChange = async (checked: boolean) => {
    if (checked) {
      if (!('Notification' in window)) {
        toast({
          variant: 'destructive',
          title: 'Unsupported Browser',
          description: 'This browser does not support desktop notifications.',
        });
        return;
      }

      if (Notification.permission === 'granted') {
        setNotificationsEnabled(true);
      } else if (Notification.permission !== 'denied') {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          setNotificationsEnabled(true);
          toast({
            title: 'Notifications Enabled',
            description: 'You will now receive task reminders.',
          });
        } else {
          toast({
            variant: 'destructive',
            title: 'Notifications Blocked',
            description: 'Please enable notifications in your browser settings.',
          });
        }
      } else {
         toast({
            variant: 'destructive',
            title: 'Notifications Blocked',
            description: 'You have previously blocked notifications. Please enable them in your browser settings.',
          });
      }
    } else {
      setNotificationsEnabled(false);
    }
  };

  return (
    <header className="bg-card/80 backdrop-blur-sm border-b sticky top-0 z-40">
      <div className="container mx-auto flex items-center justify-between p-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-8 w-8 text-primary-foreground bg-primary p-1.5 rounded-md" />
          <h1 className="text-xl md:text-2xl font-bold font-headline text-foreground">
            Pitstop Planner
          </h1>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Bell className="h-4 w-4 text-muted-foreground" />
            <Label htmlFor="notifications-switch" className="text-sm text-muted-foreground hidden sm:block">
              Reminders
            </Label>
            <Switch
              id="notifications-switch"
              checked={notificationsEnabled}
              onCheckedChange={handleNotificationsChange}
              aria-label="Toggle task reminders"
            />
          </div>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
