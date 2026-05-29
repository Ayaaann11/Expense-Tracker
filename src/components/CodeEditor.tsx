import React, { useRef, useEffect } from 'react';
import { Play, RotateCcw, Download, CheckCircle, AlertTriangle, FileCode } from 'lucide-react';
import { CodeRuleStatus } from '../types';

interface CodeEditorProps {
  code: string;
  onChange: (value: string) => void;
  onReset: () => void;
  onRun: () => void;
  constraints: CodeRuleStatus;
}

export default function CodeEditor({ code, onChange, onReset, onRun, constraints }: CodeEditorProps) {
  const lineCount = code.split('\n').length;
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Download the python code file locally
  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'expense_tracker.py';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-[#1e1e24] rounded-xl overflow-hidden border border-[#2d2d38] shadow-2xl">
      {/* Editor Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#15151a] border-b border-[#2d2d38]">
        <div className="flex items-center gap-2">
          <FileCode size={18} className="text-[#3b82f6]" />
          <span className="text-sm font-semibold tracking-wide text-gray-300 font-mono">
            expense_tracker.py
          </span>
          <span className="text-[10px] bg-[#22c55e]/10 text-[#22c55e] border border-[#22c55e]/20 px-2 py-0.5 rounded-full font-mono uppercase font-semibold">
            Python 3
          </span>
        </div>
        
        {/* Actions bar */}
        <div className="flex items-center gap-2">
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-gray-400 hover:text-white hover:bg-gray-800 transition duration-150"
            title="Reset to default compliant code"
            id="editor-btn-reset"
          >
            <RotateCcw size={14} />
            Reset
          </button>
          
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-gray-400 hover:text-white hover:bg-gray-800 transition duration-150"
            title="Download Python Script"
            id="editor-btn-download"
          >
            <Download size={14} />
            Export .py
          </button>

          <button
            onClick={onRun}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/20 active:scale-95 transition duration-150 font-mono"
            id="editor-btn-run"
          >
            <Play size={14} fill="currentColor" />
            RUN CODE
          </button>
        </div>
      </div>

      {/* Editor Main Canvas */}
      <div className="flex flex-1 overflow-hidden relative font-mono text-sm leading-relaxed">
        {/* Line Numbers Column */}
        <div className="select-none bg-[#111116] text-[#3e3e50] text-right pr-3 pl-4 py-4 min-w-[3.5rem] border-r border-[#242430]/40">
          {Array.from({ length: Math.max(lineCount, 5) }).map((_, i) => (
            <div key={i} className="h-6">
              {i + 1}
            </div>
          ))}
        </div>

        {/* Text Area Input */}
        <textarea
          ref={textareaRef}
          value={code}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 w-full h-full bg-[#18181f] text-gray-200 p-4 font-mono text-sm focus:outline-none resize-none overflow-y-auto leading-6 tab-size-4 caret-emerald-500"
          placeholder="# Write your Python 3 Expense Tracker script here..."
          spellCheck={false}
          style={{ tabSize: 4 }}
          id="python-code-textarea"
          onKeyDown={(e) => {
            if (e.key === 'Tab') {
              e.preventDefault();
              const start = e.currentTarget.selectionStart;
              const end = e.currentTarget.selectionEnd;
              const val = e.currentTarget.value;
              onChange(val.substring(0, start) + '    ' + val.substring(end));
              // Restore selections after state updates
              setTimeout(() => {
                if (textareaRef.current) {
                  textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 4;
                }
              }, 0);
            }
          }}
        />
      </div>

      {/* Constraints Dashboard Section (Educational Checks) */}
      <div className="bg-[#111116] border-t border-[#2d2d38] px-4 py-3">
        <span className="text-[11px] font-semibold text-gray-500 tracking-wider font-mono uppercase block mb-2">
          Mini-Project Constraint Inspector
        </span>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {/* Required parameters */}
          <div className={`flex items-center gap-2 p-1.5 rounded-lg border text-xs font-mono transition duration-200 ${
            constraints.hasLoops 
              ? 'bg-emerald-950/20 text-emerald-400 border-emerald-900/40' 
              : 'bg-amber-950/10 text-amber-500 border-amber-900/20'
          }`}>
            {constraints.hasLoops ? <CheckCircle size={12} className="shrink-0 text-emerald-500" /> : <AlertTriangle size={12} className="shrink-0 text-amber-500" />}
            <span>Loops State: {constraints.hasLoops ? 'Present' : 'Missing'}</span>
          </div>

          <div className={`flex items-center gap-2 p-1.5 rounded-lg border text-xs font-mono transition duration-200 ${
            constraints.hasLists 
              ? 'bg-emerald-950/20 text-emerald-400 border-emerald-900/40' 
              : 'bg-amber-950/10 text-amber-500 border-amber-900/20'
          }`}>
            {constraints.hasLists ? <CheckCircle size={12} className="shrink-0 text-emerald-400" /> : <AlertTriangle size={12} className="shrink-0 text-amber-500" />}
            <span>Lists State: {constraints.hasLists ? 'Present' : 'Missing'}</span>
          </div>

          <div className={`flex items-center gap-2 p-1.5 rounded-lg border text-xs font-mono transition duration-200 ${
            constraints.hasDicts 
              ? 'bg-emerald-950/20 text-emerald-400 border-emerald-900/40' 
              : 'bg-amber-950/10 text-amber-500 border-amber-900/20'
          }`}>
            {constraints.hasDicts ? <CheckCircle size={12} className="shrink-0 text-emerald-400" /> : <AlertTriangle size={12} className="shrink-0 text-amber-500" />}
            <span>Dicts State: {constraints.hasDicts ? 'Present' : 'Missing'}</span>
          </div>

          {/* Blocked functions logic */}
          <div className={`flex items-center gap-2 p-1.5 rounded-lg border text-xs font-mono transition duration-200 ${
            !constraints.hasFunctions && !constraints.hasFileHandling
              ? 'bg-emerald-950/20 text-emerald-400 border-emerald-900/40' 
              : 'bg-red-950/20 text-red-400 border-red-900/40 animate-pulse'
          }`}>
            {(!constraints.hasFunctions && !constraints.hasFileHandling) ? (
              <CheckCircle size={12} className="shrink-0 text-emerald-400" />
            ) : (
              <AlertTriangle size={12} className="shrink-0 text-red-500" />
            )}
            <span>
              {constraints.hasFunctions 
                ? '⚠️ No def allowed!' 
                : constraints.hasFileHandling 
                  ? '⚠️ No file handling!' 
                  : 'Compliance: OK'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
