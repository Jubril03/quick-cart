import React from 'react';
import {
  Inbox,
  Package,
  Clock,
  CheckCircle2,
  Check,
  Truck,
  Store,
  ChevronRight,
  ArrowRight
} from 'lucide-react';
import { CompletedOrder } from '../types.ts';

export type OrderStatus = CompletedOrder['status'];

interface OrderTimelineProps {
  status: OrderStatus;
  orderType: 'delivery' | 'pickup';
  onStatusChange?: (newStatus: OrderStatus) => void;
  compact?: boolean;
}

interface StepConfig {
  key: OrderStatus;
  label: string;
  shortLabel: string;
  description: string;
  activePillClass: string;
  badgeBg: string;
  badgeText: string;
  activeRing: string;
  nodeBg: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const STATUS_PILL_CONFIG: Record<
  OrderStatus,
  { label: string; pillClass: string; dotClass: string }
> = {
  Received: {
    label: 'Received',
    pillClass: 'bg-zinc-100 text-zinc-900 border-zinc-300',
    dotClass: 'bg-zinc-500',
  },
  Packing: {
    label: 'Packing',
    pillClass: 'bg-zinc-200 text-zinc-900 border-zinc-400',
    dotClass: 'bg-zinc-800 animate-pulse',
  },
  'Ready for Pickup': {
    label: 'Ready',
    pillClass: 'bg-zinc-800 text-white border-zinc-900',
    dotClass: 'bg-zinc-300',
  },
  Delivered: {
    label: 'Delivered',
    pillClass: 'bg-black text-white border-black',
    dotClass: 'bg-white',
  },
};

export const OrderStatusPill: React.FC<{
  status: OrderStatus;
  orderType?: 'delivery' | 'pickup';
  size?: 'sm' | 'md';
}> = ({ status, orderType, size = 'sm' }) => {
  const config = STATUS_PILL_CONFIG[status] || STATUS_PILL_CONFIG.Received;
  let displayLabel = config.label;
  if (status === 'Ready for Pickup' && orderType === 'delivery') {
    displayLabel = 'Ready for Dispatch';
  } else if (status === 'Delivered' && orderType === 'pickup') {
    displayLabel = 'Collected';
  }

  const sizeClasses = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-bold border transition ${config.pillClass} ${sizeClasses}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotClass}`} />
      <span>{displayLabel}</span>
    </span>
  );
};

export const OrderTimeline: React.FC<OrderTimelineProps> = ({
  status,
  orderType,
  onStatusChange,
  compact = false,
}) => {
  const steps: StepConfig[] = [
    {
      key: 'Received',
      label: 'Order Received',
      shortLabel: 'Received',
      description: 'Logged into store system',
      activePillClass: 'bg-black text-white',
      badgeBg: 'bg-zinc-100 text-zinc-900 border-zinc-300',
      badgeText: 'text-zinc-900',
      activeRing: 'ring-zinc-400',
      nodeBg: 'bg-black',
      icon: Inbox,
    },
    {
      key: 'Packing',
      label: 'Packing Items',
      shortLabel: 'Packing',
      description: 'Bagging from shelves',
      activePillClass: 'bg-black text-white',
      badgeBg: 'bg-zinc-100 text-zinc-900 border-zinc-300',
      badgeText: 'text-zinc-900',
      activeRing: 'ring-zinc-400',
      nodeBg: 'bg-black',
      icon: Package,
    },
    {
      key: 'Ready for Pickup',
      label: orderType === 'delivery' ? 'Ready for Dispatch' : 'Ready for Pickup',
      shortLabel: 'Ready',
      description: orderType === 'delivery' ? 'Rider picking up' : 'Awaiting customer pickup',
      activePillClass: 'bg-black text-white',
      badgeBg: 'bg-zinc-100 text-zinc-900 border-zinc-300',
      badgeText: 'text-zinc-900',
      activeRing: 'ring-zinc-400',
      nodeBg: 'bg-black',
      icon: orderType === 'delivery' ? Truck : Store,
    },
    {
      key: 'Delivered',
      label: orderType === 'delivery' ? 'Delivered' : 'Collected',
      shortLabel: 'Delivered',
      description: 'Order fulfilled successfully',
      activePillClass: 'bg-black text-white',
      badgeBg: 'bg-zinc-100 text-zinc-900 border-zinc-300',
      badgeText: 'text-zinc-900',
      activeRing: 'ring-zinc-400',
      nodeBg: 'bg-black',
      icon: CheckCircle2,
    },
  ];

  const currentIdx = steps.findIndex((s) => s.key === status);
  const activeStepIdx = currentIdx >= 0 ? currentIdx : 0;

  const nextStep = steps[activeStepIdx + 1];

  return (
    <div className="bg-zinc-50 rounded-2xl p-4 border border-zinc-200 space-y-3.5">
      {/* Header with active pill & quick action button */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-zinc-700 uppercase tracking-wider">
            Order Progress:
          </span>
          <OrderStatusPill status={status} orderType={orderType} size="md" />
        </div>

        {/* Quick Advance Button (Only in admin/edit mode) */}
        {onStatusChange && nextStep && (
          <button
            type="button"
            onClick={() => onStatusChange(nextStep.key)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black hover:bg-zinc-800 active:scale-95 text-white text-xs font-bold transition"
          >
            <span>Advance to &ldquo;{nextStep.shortLabel}&rdquo;</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Visual Stepper Bar */}
      <div className="relative pt-2 pb-1">
        {/* Connecting Progress Bar */}
        <div className="absolute top-6 left-6 right-6 h-1 bg-zinc-200 -translate-y-1/2 z-0 rounded-full" />
        <div
          className="absolute top-6 left-6 h-1 bg-black -translate-y-1/2 z-0 rounded-full transition-all duration-500 ease-out"
          style={{
            width: `calc(${activeStepIdx / (steps.length - 1)} * (100% - 3rem))`,
          }}
        />

        {/* Step Nodes */}
        <div className="relative z-10 grid grid-cols-4 gap-1">
          {steps.map((step, idx) => {
            const isCompleted = idx < activeStepIdx;
            const isCurrent = idx === activeStepIdx;

            const StepIcon = step.icon;

            return (
              <div
                key={step.key}
                onClick={() => onStatusChange && onStatusChange(step.key)}
                className={`flex flex-col items-center text-center group ${
                  onStatusChange ? 'cursor-pointer' : 'cursor-default'
                }`}
                title={onStatusChange ? `Click to set status to ${step.label}` : step.label}
              >
                {/* Circle Indicator */}
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isCompleted
                      ? 'bg-black text-white shadow-xs'
                      : isCurrent
                      ? 'bg-black text-white shadow-md ring-4 ring-zinc-300 ring-offset-2 ring-offset-zinc-50 scale-105'
                      : 'bg-white border-2 border-zinc-300 text-zinc-400 group-hover:border-zinc-500 group-hover:text-zinc-700'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4 stroke-[3]" />
                  ) : (
                    <StepIcon className="w-4 h-4" />
                  )}
                </div>

                {/* Step Labels */}
                <div className="mt-2.5 space-y-0.5">
                  <div
                    className={`text-xs font-bold tracking-tight transition ${
                      isCurrent
                        ? 'text-black'
                        : isCompleted
                        ? 'text-zinc-900'
                        : 'text-zinc-400'
                    }`}
                  >
                    {step.shortLabel}
                  </div>
                  {!compact && (
                    <p className="text-[10px] text-zinc-500 hidden sm:block max-w-[90px] leading-tight mx-auto">
                      {step.description}
                    </p>
                  )}
                </div>

                {/* Active Indicator Pin */}
                {isCurrent && (
                  <span className="mt-1 px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-black text-white uppercase tracking-wider">
                    Current
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
