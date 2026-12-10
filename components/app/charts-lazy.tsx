'use client';

import dynamic from 'next/dynamic';
import type { ComponentProps } from 'react';
import type * as Charts from './charts';

// The chart library (Recharts, ~90 KB) is only needed in the browser, after the page is visible. These wrappers load
// it on demand and keep the chart's space reserved meanwhile, so the page does not jump when the chart appears.
export type { SurplusPoint } from './charts';

const placeholder = () => <div className="h-full w-full animate-pulse rounded-lg bg-muted/60" aria-hidden="true" />;
const LazySurplus = dynamic(() => import('./charts').then((m) => m.SurplusChart), { ssr: false, loading: placeholder });
const LazyBars = dynamic(() => import('./charts').then((m) => m.SimpleBars), { ssr: false, loading: placeholder });
const LazyMonthly = dynamic(() => import('./charts').then((m) => m.MonthlyChart), { ssr: false, loading: placeholder });

function Reserve({ height, children }: { height: number; children: React.ReactNode }) {
  return <div style={{ minHeight: height }}>{children}</div>;
}

export function SurplusChart(props: ComponentProps<typeof Charts.SurplusChart>) {
  return <Reserve height={props.height ?? 340}><LazySurplus {...props} /></Reserve>;
}
export function SimpleBars(props: ComponentProps<typeof Charts.SimpleBars>) {
  return <Reserve height={props.height ?? 240}><LazyBars {...props} /></Reserve>;
}
export function MonthlyChart(props: ComponentProps<typeof Charts.MonthlyChart>) {
  return <Reserve height={props.height ?? 260}><LazyMonthly {...props} /></Reserve>;
}
