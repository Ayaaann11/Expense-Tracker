import React from 'react';
import { BookOpen, CheckSquare, Target, Award } from 'lucide-react';
import { CodeRuleStatus } from '../types';

interface AssignmentCardProps {
  constraints: CodeRuleStatus;
}

export default function AssignmentCard({ constraints }: AssignmentCardProps) {
  const isLoopsOk = constraints.hasLoops;
  const isListsOk = constraints.hasLists;
  const isDictsOk = constraints.hasDicts;
  const isProhibitedOk = !constraints.hasFunctions && !constraints.hasFileHandling;

  const totalPassingScore = 
    (isLoopsOk ? 25 : 0) + 
    (isListsOk ? 25 : 0) + 
    (isDictsOk ? 25 : 0) + 
    (isProhibitedOk ? 25 : 0);

  return (
    <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-xl p-4 border border-[#2d2d3c] shadow-lg flex flex-col gap-3">
      {/* Target heading */}
      <div className="flex items-center gap-2 text-indigo-400 border-b border-[#2d2d3c] pb-2">
        <Target size={18} />
        <span className="font-mono text-xs font-bold uppercase tracking-wider">
          PROJECT OUTLINE & GRADING
        </span>
      </div>

      <div className="text-xs text-gray-300 leading-relaxed font-sans">
        <p className="font-semibold text-gray-200">Problem Statement:</p>
        <p className="mt-1 text-gray-400">
          Build a personal expense tracker console application in Python 3. Allow recording date, category, desc, and amount and view dynamic spending reports.
        </p>
      </div>

      {/* Constraints rubrics list */}
      <div className="flex flex-col gap-2 font-mono text-[11px] mt-1.5">
        <div className="flex items-center justify-between text-gray-400 border-b border-[#2d2d3c]/50 pb-1">
          <span>Constraint Rubric</span>
          <span>Status (Score)</span>
        </div>

        <div className="flex items-center justify-between py-1 border-b border-[#1c1c27]">
          <div className="flex items-center gap-2">
            <CheckSquare size={13} className={isLoopsOk ? "text-emerald-400" : "text-gray-500"} />
            <span>Loops / Conditional Controls</span>
          </div>
          <span className={isLoopsOk ? "text-emerald-400 font-bold" : "text-rose-400"}>
            {isLoopsOk ? '✅ Passed (+25)' : '❌ Expected'}
          </span>
        </div>

        <div className="flex items-center justify-between py-1 border-b border-[#1c1c27]">
          <div className="flex items-center gap-2">
            <CheckSquare size={13} className={isListsOk ? "text-emerald-400" : "text-gray-500"} />
            <span>Dynamic Lists Record</span>
          </div>
          <span className={isListsOk ? "text-emerald-400 font-bold" : "text-rose-400"}>
            {isListsOk ? '✅ Passed (+25)' : '❌ Expected'}
          </span>
        </div>

        <div className="flex items-center justify-between py-1 border-b border-[#1c1c27]">
          <div className="flex items-center gap-2">
            <CheckSquare size={13} className={isDictsOk ? "text-emerald-400" : "text-gray-500"} />
            <span>Structured Dictionaries</span>
          </div>
          <span className={isDictsOk ? "text-emerald-400 font-bold" : "text-rose-400"}>
            {isDictsOk ? '✅ Passed (+25)' : '❌ Expected'}
          </span>
        </div>

        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-2">
            <CheckSquare size={13} className={isProhibitedOk ? "text-emerald-400" : "text-gray-500"} />
            <span>Strict Banned Rules (No def/file)</span>
          </div>
          <span className={isProhibitedOk ? "text-emerald-400 font-bold" : "text-rose-400"}>
            {isProhibitedOk ? '✅ Compliant (+25)' : '❌ Banned Code!'}
          </span>
        </div>
      </div>

      {/* Grade badge */}
      <div className="mt-2 bg-[#211d33] border border-[#ffb1ff]/10 rounded-lg p-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Award size={18} className="text-purple-400" />
          <span className="text-xs font-mono font-semibold text-purple-200">Grading Score:</span>
        </div>
        <span className="text-lg font-mono font-bold text-white">
          {totalPassingScore}/100
        </span>
      </div>
    </div>
  );
}
