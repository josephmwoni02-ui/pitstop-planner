'use client';

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Trash2, Clock } from 'lucide-react';
import type { Task } from '@/app/lib/types';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  notificationsEnabled: boolean;
}

export function TaskItem({ task, onToggle, onDelete, notificationsEnabled }: TaskItemProps) {
  const { toast } = useToast();
  const voiceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const alarmTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Clear any existing timeouts when task changes or notifications are disabled
    if (voiceTimeoutRef.current) clearTimeout(voiceTimeoutRef.current);
    if (alarmTimeoutRef.current) clearTimeout(alarmTimeoutRef.current);

    if (notificationsEnabled && !task.completed) {
      const now = new Date();
      const [hours, minutes] = task.time.split(':').map(Number);
      const taskTime = new Date();
      taskTime.setHours(hours, minutes, 0, 0);

      const timeUntilTask = taskTime.getTime() - now.getTime();
      
      // Schedule voice reminder 5 minutes before
      const timeUntilVoice = timeUntilTask - 5 * 60 * 1000;
      if (timeUntilVoice > 0) {
        voiceTimeoutRef.current = setTimeout(() => {
          const utterance = new SpeechSynthesisUtterance(`Reminder: ${task.title} is in 5 minutes.`);
          window.speechSynthesis.speak(utterance);
        }, timeUntilVoice);
      }

      // Schedule alarm notification at task time
      if (timeUntilTask > 0) {
        alarmTimeoutRef.current = setTimeout(() => {
          if (Notification.permission === 'granted') {
            new Notification('Task Reminder', {
              body: `${task.title} is starting now!`,
              icon: '/favicon.ico', // Optional: replace with a proper icon
            });
          } else {
             toast({
                title: "Reminder",
                description: `${task.title} is starting now! (Enable notifications for alarms)`,
             });
          }
        }, timeUntilTask);
      }
    }

    // Cleanup function to clear timeouts on unmount
    return () => {
      if (voiceTimeoutRef.current) clearTimeout(voiceTimeoutRef.current);
      if (alarmTimeoutRef.current) clearTimeout(alarmTimeoutRef.current);
    };
  }, [task, notificationsEnabled, toast]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -50, transition: { duration: 0.2 } }}
      className={cn(
        "flex items-center gap-4 p-4 rounded-lg border transition-all",
        task.completed ? 'bg-muted/50 border-dashed' : 'bg-card'
      )}
    >
      <Checkbox
        id={`task-${task.id}`}
        checked={task.completed}
        onCheckedChange={() => onToggle(task.id)}
        aria-label={`Mark ${task.title} as ${task.completed ? 'incomplete' : 'complete'}`}
      />
      <div className="flex-grow grid gap-1">
        <label
          htmlFor={`task-${task.id}`}
          className={cn(
            "font-medium cursor-pointer",
            task.completed && "line-through text-muted-foreground"
          )}
        >
          {task.title}
        </label>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span>{task.time}</span>
          {task.description && <span className="hidden md:inline">- {task.description}</span>}
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onDelete(task.id)}
        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8"
        aria-label={`Delete task ${task.title}`}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </motion.div>
  );
}
