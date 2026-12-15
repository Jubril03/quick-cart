import React, { useState } from 'react';
import { Wallet, X, Loader2, ArrowRight, Check, AlertCircle } from 'lucide-react';
import { formatNaira } from '../catalogData';

interface BudgetPlanItem {
  catalogId: string;
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  reason: string;
}

interface BudgetPlanResponse {
  success: boolean;
  budget: number;
  totalCost: number;
  remaining: number;
  summary: string;
  items: BudgetPlanItem[];
  tips: string[];
  error?: string;
}

interface BudgetAssistantProps {
  currentCart: Record<string, number>;
  cartItemCount: number;
  cartSubtotal: number;
  onApplyPlan: (items: Record<string, number>, replaceCart: boolean) => void;
}

const PRESET_BUDGETS = [5000, 10000, 20000, 50000];

export const BudgetAssistant: React.FC<BudgetAssistantProps> = ({
  currentCart,
  cartItemCount,
  cartSubtotal,
  onApplyPlan,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [budgetInput, setBudgetInput] = useState('10000');
  const [goal, setGoal] = useState('');
  const [mode, setMode] = useState<'fresh' | 'optimize'>('fresh');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [plan, setPlan] = useState<BudgetPlanResponse | null>(null);
  const [applied, setApplied] = useState(false);

  const handlePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericBudget = Number(budgetInput.replace(/[^0-9]/g, ''));
    if (!numericBudget || numericBudget < 500) {
      setError('Enter a budget of at least ₦500.');
      return;
    }

    setLoading(true);
    setError('');
    setApplied(false);

    try {
      const res = await fetch('/api/budget', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          budget: numericBudget,
          goal: goal.trim(),
          mode: mode === 'optimize' && cartItemCount > 0 ? 'optimize' : 'fresh',
          currentCart,
        }),
      });
      const data: BudgetPlanResponse = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Could not build a budget plan right now.');
        setPlan(null);
      } else {
        setPlan(data);
      }
    } catch {
      setError('Network error while creating your budget plan. Please try again.');
      setPlan(null);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (!plan || plan.items.length === 0) return;
    const nextCart: Record<string, number> = {};
    for (const item of plan.items) {
      nextCart[item.catalogId] = (nextCart[item.catalogId] || 0) + item.quantity;
    }
    onApplyPlan(nextCart, mode === 'optimize');
    setApplied(true);
    setTimeout(() => {
      setIsOpen(false);
      setApplied(false);
    }, 900);
  };

  return (
    <>
      {/* Small Floating Budget AI Icon */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open Budget AI Helper"
        title="Budget AI Helper"
        className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-40 w-12 h-12 rounded-full bg-black text-white border border-zinc-800 shadow-lg hover:bg-zinc-800 active:scale-95 transition flex items-center justify-center cursor-pointer"
      >
        <Wallet className="w-5 h-5" />
      </button>

      {/* Budget AI Modal / Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl border border-zinc-200 max-h-[88vh] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
            {/* Header */}
            <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-black leading-tight">Budget Helper</h2>
                  <p className="text-[11px] text-zinc-500">Stretch your Naira on real stall prices</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-black hover:bg-zinc-100 transition cursor-pointer"
                aria-label="Close Budget Helper"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 overflow-y-auto space-y-4">
              <form onSubmit={handlePlan} className="space-y-3.5">
                {/* Mode Toggle (only useful if cart has items) */}
                {cartItemCount > 0 && (
                  <div className="grid grid-cols-2 gap-1 p-1 bg-zinc-100 rounded-lg border border-zinc-200">
                    <button
                      type="button"
                      onClick={() => setMode('fresh')}
                      className={`py-1.5 text-xs font-semibold rounded-md transition cursor-pointer ${
                        mode === 'fresh' ? 'bg-black text-white' : 'text-zinc-600 hover:text-black'
                      }`}
                    >
                      New List
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('optimize')}
                      className={`py-1.5 text-xs font-semibold rounded-md transition cursor-pointer ${
                        mode === 'optimize' ? 'bg-black text-white' : 'text-zinc-600 hover:text-black'
                      }`}
                    >
                      Fit Cart ({formatNaira(cartSubtotal)})
                    </button>
                  </div>
                )}

                {/* Budget Amount */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-black block">
                    Your Budget (₦)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-sm font-bold text-zinc-400">₦</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={budgetInput}
                      onChange={(e) => setBudgetInput(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="10000"
                      className="w-full pl-8 pr-3 py-2 text-sm font-bold text-black bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {PRESET_BUDGETS.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setBudgetInput(String(amt))}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer ${
                          Number(budgetInput) === amt
                            ? 'bg-black text-white border-black'
                            : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:border-black'
                        }`}
                      >
                        {formatNaira(amt)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Goal Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-black block">
                    What are you buying for? <span className="text-zinc-400 font-normal">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder="e.g. Student meals for 1 week, jollof & stew..."
                    className="w-full px-3 py-2 text-xs text-black bg-white border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black placeholder:text-zinc-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-lg bg-black hover:bg-zinc-800 disabled:bg-zinc-400 text-white text-xs font-semibold transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Planning your budget...</span>
                    </>
                  ) : (
                    <>
                      <span>Plan My Budget</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>

              {error && (
                <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-300 text-xs text-black flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Result Plan */}
              {plan && (
                <div className="space-y-3 pt-2 border-t border-zinc-200">
                  <p className="text-xs text-zinc-700 leading-relaxed">{plan.summary}</p>

                  {/* Budget Summary Bar */}
                  <div className="grid grid-cols-2 gap-2 p-3 rounded-lg bg-zinc-50 border border-zinc-200 text-xs">
                    <div>
                      <span className="text-zinc-500 block text-[10px] uppercase font-semibold">Planned Total</span>
                      <span className="font-black text-black text-sm">{formatNaira(plan.totalCost)}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-zinc-500 block text-[10px] uppercase font-semibold">Balance Left</span>
                      <span className="font-black text-black text-sm">{formatNaira(plan.remaining)}</span>
                    </div>
                  </div>

                  {/* Itemized List */}
                  {plan.items.length === 0 ? (
                    <p className="text-xs text-zinc-500">
                      Your budget is too tight for a match. Try increasing the amount slightly.
                    </p>
                  ) : (
                    <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-lg overflow-hidden">
                      {plan.items.map((item) => (
                        <div key={item.catalogId} className="p-2.5 bg-white flex items-start justify-between gap-2 text-xs">
                          <div className="min-w-0">
                            <div className="font-semibold text-black">
                              {item.quantity}x {item.name}
                            </div>
                            {item.reason && (
                              <div className="text-[11px] text-zinc-500 mt-0.5">{item.reason}</div>
                            )}
                          </div>
                          <div className="font-bold text-black whitespace-nowrap">
                            {formatNaira(item.lineTotal)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Tips */}
                  {plan.tips.length > 0 && (
                    <div className="space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                        Money-saving tips
                      </div>
                      <ul className="space-y-1 text-[11px] text-zinc-600 list-disc pl-4">
                        {plan.tips.map((tip, idx) => (
                          <li key={idx}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {plan.items.length > 0 && (
                    <button
                      type="button"
                      onClick={handleApply}
                      className="w-full py-2.5 rounded-lg bg-black hover:bg-zinc-800 text-white text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {applied ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Added to Cart</span>
                        </>
                      ) : (
                        <span>
                          {mode === 'optimize' ? 'Replace Cart with This Plan' : 'Add Plan to Cart'}
                        </span>
                      )}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
