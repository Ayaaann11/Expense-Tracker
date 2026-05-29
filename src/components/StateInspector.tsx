import React from 'react';
import { Database, TrendingUp, DollarSign, ListOrdered, Percent, Sparkles } from 'lucide-react';
import { Expense } from '../types';

interface StateInspectorProps {
  expenses: Expense[];
  onRemoveExpense?: (idx: number) => void;
}

export default function StateInspector({ expenses, onRemoveExpense }: StateInspectorProps) {
  const totalSpending = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  // Group by category to draw a dynamic breakdown metrics
  const categoryBreakdown: Record<string, number> = {};
  expenses.forEach(exp => {
    categoryBreakdown[exp.category] = (categoryBreakdown[exp.category] || 0) + exp.amount;
  });

  return (
    <div className="flex flex-col h-full bg-white rounded-xl overflow-hidden border border-gray-150 shadow-sm">
      {/* Panel Header */}
      <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-100">
        <Database size={16} className="text-blue-500" />
        <span className="text-xs font-bold tracking-wider uppercase text-gray-500 font-mono">
          Memory & Program State
        </span>
      </div>

      {/* Metric totals */}
      <div className="p-4 bg-gray-50 flex items-center gap-4 border-b border-gray-100">
        <div className="flex-1 bg-white p-3 rounded-lg border border-gray-100 shadow-sm flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
            <DollarSign size={18} />
          </div>
          <div>
            <div className="text-[10px] text-gray-400 font-mono font-medium uppercase tracking-wider">
              Total Spending
            </div>
            <div className="text-xl font-bold text-gray-800 font-mono">
              ${totalSpending.toFixed(2)}
            </div>
          </div>
        </div>

        <div className="flex-1 bg-white p-3 rounded-lg border border-gray-100 shadow-sm flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
            <ListOrdered size={18} />
          </div>
          <div>
            <div className="text-[10px] text-gray-400 font-mono font-medium uppercase tracking-wider">
              Expenses Count
            </div>
            <div className="text-xl font-bold text-gray-800 font-mono">
              {expenses.length} <span className="text-xs font-normal text-gray-400">items</span>
            </div>
          </div>
        </div>
      </div>

      {/* Inner variable inspector representation */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {/* Memory Space variables display */}
        <div>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono block mb-2">
            Python variable: <code className="text-blue-600 px-1 py-0.5 bg-blue-50 rounded">expenses</code> (list of dicts)
          </span>

          {expenses.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
              <span className="text-2xl mb-1">📭</span>
              <span className="text-xs text-gray-400 font-mono font-medium">expenses = []</span>
              <span className="text-[10px] text-gray-400 text-center mt-1 leading-snug">
                Your Python list is empty! Execute Option [1] in the terminal console to insert items.
              </span>
            </div>
          ) : (
            <div className="flex flex-col gap-2 font-mono text-xs">
              {expenses.map((exp, idx) => (
                <div 
                  key={idx} 
                  className="bg-gray-50 border border-gray-150 rounded-lg p-3 hover:border-blue-400 hover:bg-blue-50/10 transition-all duration-150 group relative"
                >
                  <div className="flex items-center justify-between border-b border-gray-200 pb-1.5 mb-1.5">
                    <span className="text-blue-600 font-semibold uppercase text-[10px]">
                      dict at index [{idx}]
                    </span>
                    <span className="font-bold text-gray-700">${exp.amount.toFixed(2)}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-y-1.5 text-gray-600 pl-1">
                    <div>
                      <span className="text-gray-400">'date':</span>{' '}
                      <span className="text-emerald-700 font-semibold">"{exp.date}"</span>
                    </div>
                    <div>
                      <span className="text-gray-400">'category':</span>{' '}
                      <span className="text-purple-700 font-semibold">"{exp.category}"</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-400">'description':</span>{' '}
                      <span className="text-gray-700">"{exp.description}"</span>
                    </div>
                  </div>

                  {/* Option to delete row (client side debugging ease) */}
                  {onRemoveExpense && (
                    <button
                      onClick={() => onRemoveExpense(idx)}
                      className="absolute top-2 right-2 hidden group-hover:block text-rose-500 hover:text-rose-700 text-[10px] font-bold bg-white px-1.5 py-0.5 rounded shadow border border-gray-200 transition"
                      title="Simulate pop from list"
                    >
                      pop({idx})
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Dynamic Category breakdown charts */}
        {expenses.length > 0 && (
          <div className="border-t border-gray-100 pt-4 mt-auto">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono block mb-2">
              Category Spending Breakdown
            </span>
            <div className="flex flex-col gap-2">
              {Object.entries(categoryBreakdown).map(([cat, amt]) => {
                const percent = (amt / totalSpending) * 100;
                return (
                  <div key={cat} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs text-gray-600 font-mono">
                      <span className="font-semibold text-gray-700 capitalize">{cat}</span>
                      <span className="text-gray-500">
                        ${amt.toFixed(2)} ({percent.toFixed(0)}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-blue-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
