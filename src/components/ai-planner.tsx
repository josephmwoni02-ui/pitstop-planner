'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';

import { getAiSuggestions, getDayPlanningIdeas } from '@/app/lib/actions';
import type { AiSuggestions, DayPlanIdeas } from '@/app/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, Wand2, Bot, BrainCircuit, Loader2, Lightbulb } from 'lucide-react';

const suggestionsSchema = z.object({
  weather: z.string().min(1, 'Weather description is required.'),
  userPreferences: z.string().min(1, 'Please tell us your preferences.'),
});

const ideasSchema = z.object({
  interests: z.string().min(1, 'Please list some interests.'),
  weatherDescription: z.string().min(1, 'Weather description is required.'),
});

export function AiPlanner() {
  const [activeTab, setActiveTab] = useState('suggest');
  const [suggestions, setSuggestions] = useState<AiSuggestions | null>(null);
  const [ideas, setIdeas] = useState<DayPlanIdeas | null>(null);
  const [isSuggestionsLoading, setIsSuggestionsLoading] = useState(false);
  const [isIdeasLoading, setIsIdeasLoading] = useState(false);
  const { toast } = useToast();

  const suggestionsForm = useForm<z.infer<typeof suggestionsSchema>>({
    resolver: zodResolver(suggestionsSchema),
    defaultValues: { weather: '', userPreferences: '' },
  });

  const ideasForm = useForm<z.infer<typeof ideasSchema>>({
    resolver: zodResolver(ideasSchema),
    defaultValues: { interests: '', weatherDescription: '' },
  });

  const onSuggestionsSubmit = async (values: z.infer<typeof suggestionsSchema>) => {
    setIsSuggestionsLoading(true);
    setSuggestions(null);
    try {
      const result = await getAiSuggestions({
        ...values,
        date: new Date().toLocaleDateString(),
      });
      setSuggestions(result);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: (error as Error).message });
    } finally {
      setIsSuggestionsLoading(false);
    }
  };

  const onIdeasSubmit = async (values: z.infer<typeof ideasSchema>) => {
    setIsIdeasLoading(true);
    setIdeas(null);
    try {
      const result = await getDayPlanningIdeas({
        ...values,
        currentDate: new Date().toISOString(),
      });
      setIdeas(result);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: (error as Error).message });
    } finally {
      setIsIdeasLoading(false);
    }
  };
  
  const ResultCard = ({ children }: { children: React.ReactNode }) => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="mt-6 bg-primary/20 p-4 rounded-lg border border-primary/40"
    >
      {children}
    </motion.div>
  );

  return (
    <Card className="sticky top-24 shadow-sm hover:shadow-md transition-shadow duration-300">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline text-2xl">
          <Sparkles className="text-accent" />
          AI Planner
        </CardTitle>
        <CardDescription>Get unstuck and find inspiration for your day.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="suggest">
              <Bot className="mr-2 h-4 w-4" /> Suggest
            </TabsTrigger>
            <TabsTrigger value="ideas">
              <Wand2 className="mr-2 h-4 w-4" /> Get Ideas
            </TabsTrigger>
          </TabsList>
          <TabsContent value="suggest" className="mt-6">
            <Form {...suggestionsForm}>
              <form onSubmit={suggestionsForm.handleSubmit(onSuggestionsSubmit)} className="space-y-4">
                <FormField
                  control={suggestionsForm.control}
                  name="weather"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Current Weather</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Sunny and warm" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={suggestionsForm.control}
                  name="userPreferences"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Preferences & Interests</FormLabel>
                      <FormControl>
                        <Textarea placeholder="e.g., I enjoy being outdoors, reading, and light exercise." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isSuggestionsLoading} className="w-full">
                  {isSuggestionsLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <BrainCircuit className="mr-2 h-4 w-4" />
                  )}
                  Suggest Activities
                </Button>
              </form>
            </Form>
            <AnimatePresence>
              {isSuggestionsLoading && <div className="text-center p-6"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /></div>}
              {suggestions && (
                 <ResultCard>
                  <h4 className="font-bold mb-2">Suggestions for You:</h4>
                  <ul className="space-y-2 list-disc pl-5 text-sm">
                    {suggestions.suggestions.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                  <h4 className="font-bold mt-4 mb-2">Reasoning:</h4>
                  <p className="text-sm text-foreground/80">{suggestions.reasoning}</p>
                 </ResultCard>
              )}
            </AnimatePresence>
          </TabsContent>
          <TabsContent value="ideas" className="mt-6">
            <Form {...ideasForm}>
              <form onSubmit={ideasForm.handleSubmit(onIdeasSubmit)} className="space-y-4">
                 <FormField
                  control={ideasForm.control}
                  name="interests"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Interests</FormLabel>
                      <FormControl>
                        <Textarea placeholder="e.g., photography, cooking, history" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={ideasForm.control}
                  name="weatherDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Current Weather</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Cloudy with a chance of rain" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isIdeasLoading} className="w-full">
                   {isIdeasLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Lightbulb className="mr-2 h-4 w-4" />
                  )}
                  Generate Ideas
                </Button>
              </form>
            </Form>
            <AnimatePresence>
               {isIdeasLoading && <div className="text-center p-6"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /></div>}
               {ideas && (
                 <ResultCard>
                   <h4 className="font-bold mb-2">Here are some ideas:</h4>
                   <ul className="space-y-2 list-disc pl-5 text-sm">
                     {ideas.ideas.map((idea, i) => <li key={i}>{idea}</li>)}
                   </ul>
                 </ResultCard>
               )}
            </AnimatePresence>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
