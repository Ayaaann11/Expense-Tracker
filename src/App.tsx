/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Terminal, Database, Sparkles, BookOpen, AlertCircle, FileCode, Landmark, HelpCircle, CheckCircle, ChevronRight } from 'lucide-react';
import CodeEditor from './components/CodeEditor';
import TerminalSimulator from './components/TerminalSimulator';
import StateInspector from './components/StateInspector';
import AiTutor from './components/AiTutor';
import AssignmentCard from './components/AssignmentCard';
import { DEFAULT_PYTHON_CODE } from './data/defaultPython';
import { checkPythonConstraints } from './utils/codeChecker';
import { Expense } from './types';

export default function App() {
  const [code, setCode] = useState(DEFAULT_PYTHON_CODE);
  const [expenses, setExpenses] = useState<Expense[]>([
    { date: '05-11-2025', category: 'Food', description: 'Groceries at Walmart', amount: 45.50 },
    { date: '06-11-2025', category: 'Transport', description: 'Bus tickets', amount: 8.00 },
    { date: '07-11-2025', category: 'Rent', description: 'Shared room utilities', amount: 150.00 }
  ]);
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<'terminal' | 'memory' | 'tutor'>('terminal');

  // Derive constraints in real-time
  const constraints = useMemo(() => {
    return checkPythonConstraints(code);
  }, [code]);

  // Code Reset handler
  const handleResetCode = () => {
    setCode(DEFAULT_PYTHON_CODE);
  };

  // Run trigger from editor button
  const handleRunCode = () => {
    setActiveTab('terminal');
    setIsRunning(true);
  };

  // Sync index items delete from state inspector
  const handleRemoveExpense = (index: number) => {
    setExpenses(prev => prev.filter((_, idx) => idx !== index));
  };

  return (
    <div className="flex flex-col h-screen bg-[#09090b] text-white">
      {/* Platform Header Navigator */}
      <header className="flex h-14 items-center justify-between border-b border-gray-800 bg-[#0c0c0e] px-6">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5 p-1 px-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[10px] uppercase font-bold tracking-wider items-center">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Active Playground
          </div>
          <h1 className="text-sm font-semibold tracking-wide text-gray-200 flex items-center gap-2">
            <span className="font-mono text-gray-500 text-xs font-normal">Ahmed's Lab</span>
            <ChevronRight className="text-gray-600 shrink-0" size={14} />
            Python Expense Tracker Space
          </h1>
        </div>

        {/* Global summary badge logs */}
        <div className="flex items-center gap-4 text-xs font-mono text-gray-400">
          <div className="hidden md:flex items-center gap-1.5 bg-gray-900 border border-gray-800 px-3 py-1.5 rounded-full">
            <FileCode size={13} className="text-blue-400" />
            <span>expense_tracker.py</span>
          </div>
          <span className="text-gray-600 hidden sm:inline">|</span>
          <span className="text-[11px] text-gray-400">User: ahmedayaan051@gmail.com</span>
        </div>
      </header>

      {/* Primary Workspace Grid Split */}
      <main className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 bg-[#0a0a0f]">
        
        {/* Left Column (5/12): Instructions checklist & Assignment details */}
        <section className="lg:col-span-4 flex flex-col gap-4 overflow-y-auto">
          {/* Assignment guidelines rubrics */}
          <AssignmentCard constraints={constraints} />
          
          {/* Quick learning card on constraints */}
          <div className="bg-white/5 border border-white/5 p-4 rounded-xl flex flex-col gap-2">
            <div className="flex items-center gap-2 text-blue-400 text-xs font-mono font-bold uppercase">
              <BookOpen size={14} />
              Educational Guidelines
            </div>
            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              This exercise enforces <span className="text-gray-200">basic programmatic building-blocks</span>: Sequential execution, basic loops (<code className="text-blue-300">while</code>), conditional branches (<code className="text-blue-300">if-elif-else</code>), dynamic list insertion (<code className="text-blue-300">expenses.append(obj)</code>), and key-value records manipulation (<code className="text-blue-300">dictionary</code>).
            </p>
            <div className="bg-[#181822]/40 rounded-lg p-2.5 border border-[#2d2d3c]/50 text-[11px] font-mono text-blue-300/90 leading-relaxed">
              👉 Tip: Try running Option 1 to add records. Watch the memory updates slide in on the <span className="text-white hover:underline cursor-pointer" onClick={() => setActiveTab('memory')}>Memory State Inspector</span>!
            </div>
          </div>
        </section>

        {/* Middle Column (4/12): The custom Python IDE interface */}
        <section className="lg:col-span-4 flex flex-col order-first lg:order-none h-full overflow-hidden">
          <CodeEditor 
            code={code} 
            onChange={setCode} 
            onReset={handleResetCode} 
            onRun={handleRunCode}
            constraints={constraints}
          />
        </section>

        {/* Right Column (4/12): Multifaceted Active Shell Console / Tools Drawer */}
        <section className="lg:col-span-4 flex flex-col h-full overflow-hidden">
          {/* Action Tabs selectors */}
          <div className="flex items-center bg-[#13131a] p-1 rounded-t-xl border-x border-t border-[#23232f] gap-1 shrink-0">
            <button
              onClick={() => setActiveTab('terminal')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-mono font-bold transition duration-150 ${
                activeTab === 'terminal'
                  ? 'bg-[#1a1a24] text-emerald-400 border border-[#2d2d3c]'
                  : 'text-gray-400 hover:text-white hover:bg-[#1a1a24]/30'
              }`}
              id="tab-terminal-btn"
            >
              <Terminal size={12} />
              Console Terminal
            </button>
            
            <button
              onClick={() => setActiveTab('memory')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-mono font-bold transition duration-150 ${
                activeTab === 'memory'
                  ? 'bg-blue-50 text-blue-700 border border-blue-100 shadow-sm'
                  : 'text-gray-400 hover:text-white hover:bg-[#1a1a24]/30'
              }`}
              id="tab-memory-btn"
            >
              <Database size={12} />
              Live Memory
            </button>

            <button
              onClick={() => setActiveTab('tutor')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-mono font-bold transition duration-150 ${
                activeTab === 'tutor'
                  ? 'bg-[#edf2f7]/10 text-blue-400 border border-[#2d2d3c]'
                  : 'text-gray-400 hover:text-white hover:bg-[#1a1a24]/30'
              }`}
              id="tab-tutor-btn"
            >
              <Sparkles size={12} />
              AI Code Tutor
            </button>
          </div>

          {/* Active Tab Drawer Pane Content */}
          <div className="flex-1 overflow-hidden">
            {activeTab === 'terminal' && (
              <TerminalSimulator 
                expenses={expenses}
                setExpenses={setExpenses}
                isRunning={isRunning}
                setIsRunning={setIsRunning}
                onCodeRunTrigger={handleRunCode}
              />
            )}
            
            {activeTab === 'memory' && (
              <StateInspector 
                expenses={expenses}
                onRemoveExpense={handleRemoveExpense}
              />
            )}

            {activeTab === 'tutor' && (
              <AiTutor pythonCode={code} />
            )}
          </div>
        </section>

      </main>
    </div>
  );
}

