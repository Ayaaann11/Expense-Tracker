import React, { useState, useEffect, useRef } from 'react';
import { Terminal, RefreshCw, Power } from 'lucide-react';
import { Expense, TerminalLine } from '../types';

interface TerminalSimulatorProps {
  expenses: Expense[];
  setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>;
  isRunning: boolean;
  setIsRunning: (val: boolean) => void;
  onCodeRunTrigger: () => void;
}

type StepType = 
  | 'menu' 
  | 'add_date' 
  | 'add_category' 
  | 'add_description' 
  | 'add_amount';

export default function TerminalSimulator({
  expenses,
  setExpenses,
  isRunning,
  setIsRunning,
  onCodeRunTrigger
}: TerminalSimulatorProps) {
  const [history, setHistory] = useState<TerminalLine[]>([
    { text: 'Python 3.11.2 (default, Oct  4 2025, 12:00:00)', type: 'system' },
    { text: 'Use the editor on the left and click "RUN CODE" to test your Expense Tracker app.', type: 'system' }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [step, setStep] = useState<StepType>('menu');
  const [tempExpense, setTempExpense] = useState<Partial<Expense>>({});
  
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll terminal to bottom
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, inputVal]);

  // Keep focus on the typing input when clicking terminal area
  const handleTerminalClick = () => {
    inputRef.current?.focus();
  };

  // Run/Start the python script
  const startProgram = () => {
    setIsRunning(true);
    setStep('menu');
    setTempExpense({});
    setHistory([
      { text: '=== Python Execution Started: expense_tracker.py ===', type: 'system' },
      { text: 'Welcome to Expense Tracker 💸', type: 'success' },
      { text: '', type: 'output' },
      ...getMenuLines()
    ]);
  };

  // Exit/Stop the program
  const stopProgram = () => {
    setIsRunning(false);
    setHistory(prev => [
      ...prev,
      { text: '>>> Program terminated.', type: 'system' }
    ]);
  };

  // Helper menu strings
  const getMenuLines = (): TerminalLine[] => [
    { text: '======= MENU =======', type: 'output' },
    { text: '[1] Add Expense', type: 'output' },
    { text: '[2] View All Expenses', type: 'output' },
    { text: '[3] View Total Spending', type: 'output' },
    { text: '[4] Exit', type: 'output' },
    { text: '====================', type: 'output' },
    { text: 'Enter your choice (1-4): ', type: 'output' }
  ];

  // Key Down Events (handling manual typing inside simulator)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isRunning) return;

    if (e.key === 'Enter') {
      const command = inputVal;
      setInputVal('');

      // Add their terminal prompt representation
      setHistory(prev => [...prev, { text: command, type: 'input' }]);

      // Control steps
      processCommand(command);
    }
  };

  const processCommand = (userInput: string) => {
    const trimmed = userInput.trim();

    if (step === 'menu') {
      if (trimmed === '1') {
        setStep('add_date');
        setHistory(prev => [
          ...prev,
          { text: 'Enter date (DD-MM-YYYY): ', type: 'output' }
        ]);
      } else if (trimmed === '2') {
        // Show recorded items
        if (expenses.length === 0) {
          setHistory(prev => [
            ...prev,
            { text: 'No expenses recorded yet! 📭', type: 'error' },
            { text: '', type: 'output' },
            ...getMenuLines()
          ]);
        } else {
          const tableHeaders = [
            '------------------------------------------------------------',
            'Date         | Category        | Description          | Amount    ',
            '------------------------------------------------------------'
          ];
          const tableBody = expenses.map(exp => {
            const dateStr = exp.date.padEnd(12);
            const catStr = exp.category.padEnd(15);
            const descStr = exp.description.padEnd(20);
            const amtStr = `$${exp.amount.toFixed(2)}`.padEnd(10);
            return `${dateStr} | ${catStr} | ${descStr} | ${amtStr}`;
          });
          
          setHistory(prev => [
            ...prev,
            ...tableHeaders.map(h => ({ text: h, type: 'output' })),
            ...tableBody.map(b => ({ text: b, type: 'output' })),
            { text: '------------------------------------------------------------', type: 'output' },
            { text: '', type: 'output' },
            ...getMenuLines()
          ]);
        }
      } else if (trimmed === '3') {
        // View totals
        const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
        setHistory(prev => [
          ...prev,
          { text: `Total spending so far: $${total.toFixed(2)} 💰`, type: 'success' },
          { text: '', type: 'output' },
          ...getMenuLines()
        ]);
      } else if (trimmed === '4') {
        // Exit
        setHistory(prev => [
          ...prev,
          { text: 'Thank you for using Expense Tracker! Goodbye! 👋', type: 'success' },
          { text: '=== Python Execution Completed ===', type: 'system' }
        ]);
        setIsRunning(false);
      } else {
        setHistory(prev => [
          ...prev,
          { text: 'Invalid choice! Please select a valid option (1-4).', type: 'error' },
          { text: '', type: 'output' },
          ...getMenuLines()
        ]);
      }
    } else if (step === 'add_date') {
      const dateVal = trimmed || new Date().toLocaleDateString('en-GB').replace(/\//g, '-');
      setTempExpense(prev => ({ ...prev, date: dateVal }));
      setStep('add_category');
      setHistory(prev => [
        ...prev,
        { text: 'Enter category (e.g. Food, Transport, Rent): ', type: 'output' }
      ]);
    } else if (step === 'add_category') {
      const catVal = trimmed || 'General';
      setTempExpense(prev => ({ ...prev, category: catVal }));
      setStep('add_description');
      setHistory(prev => [
        ...prev,
        { text: 'Enter description: ', type: 'output' }
      ]);
    } else if (step === 'add_description') {
      const descVal = trimmed || 'Unspecified Expense';
      setTempExpense(prev => ({ ...prev, description: descVal }));
      setStep('add_amount');
      setHistory(prev => [
        ...prev,
        { text: 'Enter amount ($): ', type: 'output' }
      ]);
    } else if (step === 'add_amount') {
      // Manual numeric validation simulation matching Python loop
      let isValid = true;
      for (let i = 0; i < trimmed.length; i++) {
        const char = trimmed[i];
        if (!((char >= '0' && char <= '9') || char === '.')) {
          isValid = false;
        }
      }
      
      const dotsCount = (trimmed.match(/\./g) || []).length;
      if (isValid && dotsCount <= 1 && trimmed.length > 0) {
        const amountFloat = parseFloat(trimmed);
        const finalExpense: Expense = {
          date: tempExpense.date || '01-01-2025',
          category: tempExpense.category || 'General',
          description: tempExpense.description || 'Unspecified',
          amount: amountFloat
        };

        setExpenses(prev => [...prev, finalExpense]);
        setTempExpense({});
        setStep('menu');
        setHistory(prev => [
          ...prev,
          { text: '', type: 'output' },
          { text: 'Expense added successfully! ✅', type: 'success' },
          { text: '', type: 'output' },
          ...getMenuLines()
        ]);
      } else {
        setHistory(prev => [
          ...prev,
          { text: 'Invalid amount! Please enter a numeric value.', type: 'error' },
          { text: 'Enter amount ($): ', type: 'output' }
        ]);
      }
    }
  };

  // Expose start externally to trigger from run buttons
  useEffect(() => {
    if (isRunning && history.length <= 2) {
      startProgram();
    }
  }, [isRunning]);

  return (
    <div className="flex flex-col h-full bg-[#0d0d12] rounded-xl overflow-hidden border border-[#23232f] shadow-2xl">
      {/* Terminal Header Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#13131a] border-b border-[#23232f]">
        <div className="flex items-center gap-2">
          <Terminal size={16} className="text-emerald-400" />
          <span className="text-xs font-semibold tracking-wider font-mono text-gray-400 uppercase">
            Interactive Shell Console
          </span>
        </div>

        {/* Console power controls */}
        <div className="flex items-center gap-2">
          {isRunning ? (
            <button
              onClick={stopProgram}
              className="flex items-center gap-1 text-[11px] font-mono px-2.5 py-1 rounded bg-rose-950/40 text-rose-400 hover:bg-rose-900/50 hover:text-rose-300 border border-rose-900/30 transition duration-150"
              id="terminal-btn-stop"
            >
              <Power size={11} />
              STOP
            </button>
          ) : (
            <button
              onClick={startProgram}
              className="flex items-center gap-1 text-[11px] font-mono px-2.5 py-1 rounded bg-emerald-950/40 text-emerald-400 hover:bg-emerald-900/50 hover:text-emerald-300 border border-emerald-900/30 transition duration-150"
              id="terminal-btn-start"
            >
              <RefreshCw size={11} className="animate-spin-slow" />
              RESTART
            </button>
          )}
        </div>
      </div>

      {/* Output Console Canvas */}
      <div
        onClick={handleTerminalClick}
        className="flex-1 overflow-y-auto p-4 font-mono text-sm leading-relaxed text-gray-300 flex flex-col gap-1 cursor-text scrollbar-thin scrollbar-thumb-gray-800"
      >
        {history.map((line, idx) => {
          let lineClass = 'text-gray-300';
          if (line.type === 'system') {
            lineClass = 'text-blue-400 text-xs py-1 border-y border-[#181825]/40 my-1 block';
          } else if (line.type === 'success') {
            lineClass = 'text-emerald-400 font-semibold';
          } else if (line.type === 'error') {
            lineClass = 'text-amber-500';
          } else if (line.type === 'input') {
            lineClass = 'text-white font-bold pl-1 border-l border-emerald-700/50';
          }

          return (
            <div key={idx} className={`${lineClass} whitespace-pre-wrap`}>
              {line.type === 'input' && <span className="text-emerald-400 mr-2">➜</span>}
              {line.text}
            </div>
          );
        })}

        {/* Input Interactive Caret Section */}
        {isRunning && (
          <div className="flex items-center text-white mt-1">
            <span className="text-emerald-400 mr-2">➜</span>
            <span className="relative flex-1">
              {inputVal}
              <span className="inline-block w-2 h-4 ml-0.5 bg-emerald-400 animate-pulse relative top-0.5" />
              <input
                ref={inputRef}
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={handleKeyDown}
                className="absolute inset-0 opacity-0 bg-transparent text-transparent border-none outline-none focus:ring-0 focus:outline-none"
                autoFocus={isRunning}
                id="terminal-input"
              />
            </span>
          </div>
        )}

        {/* Placeholder if not active */}
        {!isRunning && (
          <div className="flex flex-col items-center justify-center flex-1 text-center py-12 text-gray-500">
            <Terminal size={40} className="text-gray-700 mb-4 stroke-1 animate-pulse" />
            <p className="text-sm font-semibold text-gray-400">Terminal Process Offline</p>
            <p className="text-xs text-gray-600 max-w-[260px] mt-1.5 leading-relaxed">
              Click <span className="text-emerald-500 font-semibold">RUN CODE</span> above or use the restart triggers to boot Python Expense Tracker execution.
            </p>
          </div>
        )}

        <div ref={terminalEndRef} />
      </div>
    </div>
  );
}
