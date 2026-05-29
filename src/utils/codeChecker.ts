import { CodeRuleStatus } from '../types';

export function checkPythonConstraints(code: string): CodeRuleStatus {
  const cleanCode = code
    // Remove comments
    .replace(/#.*$/gm, '')
    // Remove quotes/strings to avoid matching terms inside messages
    .replace(/(["'])(?:(?=(\\?))\2.)*?\1/g, '');

  const hasLoops = /\bfor\b|\bwhile\b/.test(cleanCode);
  const hasConditionals = /\bif\b|\belif\b|\belse\b/.test(cleanCode);
  
  // Look for square brackets or list declarations
  const hasLists = /\[.*\]|\blist\b/.test(cleanCode);
  
  // Look for curly brackets or dict declarations
  const hasDicts = /\{.*\}|\bdict\b/.test(cleanCode);
  
  // Check for prohibited constructs
  const hasFunctions = /\bdef\s+/.test(cleanCode);
  const hasFileHandling = /\bopen\s*\(|\bwith\s+open/.test(cleanCode);
  
  // Check if they imported anything (except maybe printing/basic stuff)
  const hasExternalImports = /\bimport\b|\bfrom\b\s+\w+\s+\bimport\b/.test(cleanCode);

  return {
    hasLoops,
    hasConditionals,
    hasLists,
    hasDicts,
    hasFunctions,
    hasFileHandling,
    hasExternalImports
  };
}
