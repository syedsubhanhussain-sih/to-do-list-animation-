"use client";

import React, { useState, Suspense } from 'react';
import dynamic from 'next/dynamic';
import { hyperspeedPresets } from '@/lib/hyperspeed-presets';
import { TodoList } from '@/components/todo-list';
import { Skeleton } from './ui/skeleton';
import { type HyperspeedOptions } from './hyperspeed';

const Hyperspeed = dynamic(() => import('@/components/hyperspeed'), {
  ssr: false,
  loading: () => <Skeleton className="absolute inset-0 bg-black" />
});

export function TodoApp() {
    const [hyperspeedOptions, setHyperspeedOptions] = useState<Partial<HyperspeedOptions>>(hyperspeedPresets.one);

    return (
        <>
            <div className="absolute inset-0 -z-10">
                <Suspense fallback={<Skeleton className="h-full w-full bg-black" />}>
                   <Hyperspeed effectOptions={hyperspeedOptions} />
                </Suspense>
            </div>
            <div className="flex items-center justify-center h-full w-full p-4">
                <TodoList setHyperspeedOptions={setHyperspeedOptions} />
            </div>
        </>
    );
}
