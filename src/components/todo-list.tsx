"use client";

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Wand2, Settings } from 'lucide-react';
import useLocalStorage from '@/hooks/use-local-storage';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { TodoItem } from '@/components/todo-item';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { suggestHyperspeedSettings } from '@/ai/flows/suggest-hyperspeed-settings';
import { hyperspeedPresets } from '@/lib/hyperspeed-presets';
import { useToast } from '@/hooks/use-toast';
import { type HyperspeedOptions } from './hyperspeed';

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

export function TodoList({ setHyperspeedOptions }: { setHyperspeedOptions: React.Dispatch<React.SetStateAction<Partial<HyperspeedOptions>>> }) {
  const [todos, setTodos] = useLocalStorage<Todo[]>('todos', []);
  const [newTodo, setNewTodo] = useState('');
  const { toast } = useToast();

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTodo.trim() === '') {
        toast({
            title: "Empty task",
            description: "Please enter a task.",
            variant: "destructive",
        });
        return;
    }
    setTodos([...todos, { id: Date.now().toString(), text: newTodo, completed: false }]);
    setNewTodo('');
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(todo => (todo.id === id ? { ...todo, completed: !todo.completed } : todo)));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };
  
  const [aiPrompt, setAiPrompt] = useState('A neon-lit cyberpunk city');
  const [isGenerating, setIsGenerating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleGenerateSettings = async () => {
    if(!aiPrompt.trim()){
        toast({
            title: "Empty prompt",
            description: "Please describe the background you want.",
            variant: "destructive",
        });
        return;
    }
    setIsGenerating(true);
    try {
        const result = await suggestHyperspeedSettings({ preference: aiPrompt });
        if (result && result.settings) {
            const aiSettings = result.settings;
            // The AI returns numbers as strings sometimes, so we need to parse them
            const parsedSettings = {
                ...aiSettings,
                lanesPerRoad: Number(aiSettings.lanesPerRoad),
                speedUp: Number(aiSettings.speedUp),
                carLightsFade: Number(aiSettings.carLightsFade),
                colors: {
                  ...aiSettings.colors,
                  roadColor: Number(aiSettings.colors.roadColor),
                  islandColor: Number(aiSettings.colors.islandColor),
                  background: Number(aiSettings.colors.background),
                  shoulderLines: Number(aiSettings.colors.shoulderLines),
                  brokenLines: Number(aiSettings.colors.brokenLines),
                  sticks: Number(aiSettings.colors.sticks),
                  leftCars: Array.isArray(aiSettings.colors.leftCars) ? aiSettings.colors.leftCars.map(Number) : [],
                  rightCars: Array.isArray(aiSettings.colors.rightCars) ? aiSettings.colors.rightCars.map(Number) : [],
                }
              };
              setHyperspeedOptions(parsedSettings);
            toast({
                title: "Background updated!",
                description: "The background has been updated with AI suggestions.",
            });
            setDialogOpen(false);
        } else {
            throw new Error("AI did not return any settings.");
        }
    } catch(e) {
        console.error(e);
        toast({
            title: "Generation Failed",
            description: e.message || "Could not generate settings. Please try again.",
            variant: "destructive",
        });
    } finally {
        setIsGenerating(false);
    }
  }

  return (
    <Card className="w-full max-w-lg bg-card/10 border-white/20 shadow-lg backdrop-blur-sm">
      <CardHeader className="text-center">
        <CardTitle className="text-4xl font-bold">Crystal Task</CardTitle>
        <CardDescription>Your tasks, with a touch of magic.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleAddTodo} className="flex gap-2 mb-4">
          <Input
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            placeholder="Add a new task..."
            className="bg-background/70"
          />
          <Button type="submit" size="icon">
            <Plus className="h-4 w-4" />
          </Button>
        </form>
        <ScrollArea className="h-[250px] pr-4">
          <AnimatePresence>
            {todos.length > 0 ? (
              todos.map(todo => (
                <motion.div
                  key={todo.id}
                  layout
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.3 }}
                >
                  <TodoItem todo={todo} onToggle={toggleTodo} onDelete={deleteTodo} />
                </motion.div>
              ))
            ) : (
                <div className="text-center text-muted-foreground py-10">
                    <p>No tasks yet. Add one to get started!</p>
                </div>
            )}
          </AnimatePresence>
        </ScrollArea>
      </CardContent>
      <Separator />
      <CardFooter className="p-4 flex-col sm:flex-row gap-2 items-center justify-between">
        <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-muted-foreground"/>
            <p className="text-sm text-muted-foreground">Background:</p>
        </div>
        <div className="flex gap-2">
            <Select onValueChange={(value) => setHyperspeedOptions(hyperspeedPresets[value])}>
                <SelectTrigger className="w-[130px] bg-background/70">
                    <SelectValue placeholder="Presets" />
                </SelectTrigger>
                <SelectContent>
                    {Object.keys(hyperspeedPresets).map(key => (
                        <SelectItem key={key} value={key} className="capitalize">{key}</SelectItem>
                    ))}
                </SelectContent>
            </Select>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                    <Button variant="outline" className="bg-background/70">
                        <Wand2 className="mr-2 h-4 w-4" />
                        Generate
                    </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px] bg-card/80 backdrop-blur-xl">
                    <DialogHeader>
                    <DialogTitle>Generate with AI</DialogTitle>
                    <DialogDescription>
                        Describe the background you'd like to see.
                    </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <Textarea
                            id="ai-prompt"
                            value={aiPrompt}
                            onChange={(e) => setAiPrompt(e.target.value)}
                            placeholder="e.g. 'a neon-lit cyberpunk city'"
                            className="bg-background/70"
                        />
                    </div>
                    <DialogFooter>
                    <Button onClick={handleGenerateSettings} disabled={isGenerating}>
                        {isGenerating ? 'Generating...' : 'Generate'}
                    </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
      </CardFooter>
    </Card>
  );
}
