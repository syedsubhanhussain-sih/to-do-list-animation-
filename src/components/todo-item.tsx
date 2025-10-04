"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import type { Todo } from '@/components/todo-list';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-4 p-3 my-2 rounded-lg transition-colors duration-300",
        "bg-black/30 hover:bg-black/50 border border-white/10",
        todo.completed && "bg-black/20"
      )}
    >
      <Checkbox
        id={`todo-${todo.id}`}
        checked={todo.completed}
        onCheckedChange={() => onToggle(todo.id)}
        aria-label={`Mark ${todo.text} as ${todo.completed ? 'incomplete' : 'complete'}`}
        className="border-white/30 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
      />
      <label
        htmlFor={`todo-${todo.id}`}
        className={cn(
          "flex-1 text-sm cursor-pointer transition-all duration-300 text-white/90",
          todo.completed && "line-through text-white/40"
        )}
      >
        {todo.text}
      </label>
      <Button
        variant="ghost"
        size="icon"
        className="text-white/50 hover:text-destructive h-8 w-8"
        onClick={() => onDelete(todo.id)}
        aria-label={`Delete task: ${todo.text}`}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}
