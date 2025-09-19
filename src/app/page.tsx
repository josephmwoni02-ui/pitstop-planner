'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion } from 'framer-motion';

import type { Task } from '@/app/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Plus, Trash2, ClipboardList } from 'lucide-react';

import { TaskItem } from '@/components/task-item';
import { AiPlanner } from '@/components/ai-planner';
import { PlannerHeader } from '@/components/planner-header';

const taskSchema = z.object({
  title: z.string().min(1, 'Task title is required'),
  description: z.string().optional(),
  time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)'),
});

export default function PlannerPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const storedTasks = localStorage.getItem('daydream-tasks');
    if (storedTasks) {
      setTasks(JSON.parse(storedTasks));
    }
  }, []);

  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('daydream-tasks', JSON.stringify(tasks));
    }
  }, [tasks, isMounted]);

  const form = useForm<z.infer<typeof taskSchema>>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      time: '',
    },
  });

  const handleAddTask = (values: z.infer<typeof taskSchema>) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      completed: false,
      ...values,
      description: values.description || '',
    };
    setTasks(prev => [...prev, newTask].sort((a, b) => a.time.localeCompare(b.time)));
    form.reset();
  };

  const toggleTaskCompletion = (id: string) => {
    setTasks(tasks.map(task => (task.id === id ? { ...task, completed: !task.completed } : task)));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(task => task.id !== id));
  };
  
  const sortedTasks = [...tasks].sort((a,b) => a.time.localeCompare(b.time));

  return (
    <div className="flex flex-col min-h-screen">
      <PlannerHeader
        notificationsEnabled={notificationsEnabled}
        setNotificationsEnabled={setNotificationsEnabled}
      />

      <main className="flex-grow container mx-auto p-4 md:p-8">
        <div className="grid gap-8 lg:grid-cols-3 xl:grid-cols-5">
          <div className="lg:col-span-2 xl:col-span-3 space-y-8">
            <Card className="overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
              <CardHeader>
                <CardTitle className="font-headline text-2xl">Add a New Task</CardTitle>
                <CardDescription>What do you want to accomplish today?</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(handleAddTask)} className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Task Title</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Morning workout" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="time"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Time (HH:MM)</FormLabel>
                            <FormControl>
                              <Input type="time" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., 30 mins of cardio" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full md:w-auto bg-accent text-accent-foreground hover:bg-accent/90">
                      <Plus className="mr-2 h-4 w-4" />
                      Add Task
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>

            <Card className="shadow-sm hover:shadow-md transition-shadow duration-300">
              <CardHeader>
                <CardTitle className="font-headline text-2xl">Today's Schedule</CardTitle>
                <CardDescription>Your plan for the day. Stay focused!</CardDescription>
              </CardHeader>
              <CardContent>
                {sortedTasks.length > 0 ? (
                  <div className="space-y-4">
                    <AnimatePresence>
                      {sortedTasks.map(task => (
                        <TaskItem
                          key={task.id}
                          task={task}
                          onToggle={toggleTaskCompletion}
                          onDelete={deleteTask}
                          notificationsEnabled={notificationsEnabled}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                ) : (
                  <div className="text-center py-10 border-2 border-dashed rounded-lg">
                    <ClipboardList className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-4 text-lg font-medium">No tasks yet</h3>
                    <p className="mt-1 text-sm text-muted-foreground">Add a task to get started.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1 xl:col-span-2">
            <AiPlanner />
          </div>
        </div>
      </main>

      <footer className="text-center p-4 text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} DayDream Planner. All rights reserved.</p>
      </footer>
    </div>
  );
}
