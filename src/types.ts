export interface Expense {
  date: string;
  category: string;
  description: string;
  amount: number;
}

export interface TerminalLine {
  text: string;
  type: 'output' | 'input' | 'error' | 'success' | 'system';
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface CodeRuleStatus {
  hasLoops: boolean;
  hasConditionals: boolean;
  hasLists: boolean;
  hasDicts: boolean;
  hasFunctions: boolean; // def (warning)
  hasFileHandling: boolean; // open (warning)
  hasExternalImports: boolean; // import (warning)
}
