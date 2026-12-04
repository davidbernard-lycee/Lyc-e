import React, { useState } from 'react';
import { Calculator, Delete, X } from 'lucide-react';
import { useLang } from '../i18n/LanguageContext';

interface ScientificCalculatorProps {
  defaultOpen?: boolean;
  contextHint?: string;
  simpleMode?: boolean;
}

type Token =
  | { type: 'num'; value: number }
  | { type: 'op'; value: '+' | '-' | '*' | '/' | '^' }
  | { type: 'paren'; value: '(' | ')' };

function evaluateMathExpression(rawInput: string): number {
  const cleaned = rawInput
    .replace(/\s+/g, '')
    .replace(/,/g, '.')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/%/g, '*0.01');

  if (!cleaned) throw new Error('Empty');
  if (!/^[0-9+\-*/^().]+$/.test(cleaned)) {
    throw new Error('Syntax');
  }

  // Tokenize numbers, operators, parentheses (supporting unary +/-)
  const tokens: Token[] = [];
  let i = 0;
  while (i < cleaned.length) {
    const ch = cleaned[i];
    if (ch === '(' || ch === ')') {
      tokens.push({ type: 'paren', value: ch });
      i += 1;
      continue;
    }

    const prev = tokens[tokens.length - 1];
    const expectsUnary =
      !prev || prev.type === 'op' || (prev.type === 'paren' && prev.value === '(');

    if ((ch >= '0' && ch <= '9') || ch === '.' || (expectsUnary && (ch === '-' || ch === '+'))) {
      let numStr = '';
      if (ch === '-' || ch === '+') {
        numStr += ch;
        i += 1;
      }
      let dotCount = 0;
      let digitCount = 0;
      while (i < cleaned.length) {
        const c = cleaned[i];
        if (c >= '0' && c <= '9') {
          numStr += c;
          digitCount += 1;
          i += 1;
        } else if (c === '.') {
          dotCount += 1;
          if (dotCount > 1) throw new Error('Syntax');
          numStr += c;
          i += 1;
        } else {
          break;
        }
      }
      if (digitCount === 0) {
        if (numStr === '-' && cleaned[i] === '(') {
          tokens.push({ type: 'num', value: -1 });
          tokens.push({ type: 'op', value: '*' });
          continue;
        }
        if (numStr === '+' && cleaned[i] === '(') {
          continue;
        }
        throw new Error('Syntax');
      }
      const parsed = Number(numStr);
      if (!Number.isFinite(parsed)) throw new Error('Syntax');
      tokens.push({ type: 'num', value: parsed });
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      tokens.push({ type: 'op', value: ch });
      i += 1;
      continue;
    }

    throw new Error('Syntax');
  }

  let pos = 0;

  const parsePrimary = (): number => {
    const tok = tokens[pos];
    if (!tok) throw new Error('Syntax');
    if (tok.type === 'num') {
      pos += 1;
      return tok.value;
    }
    if (tok.type === 'paren' && tok.value === '(') {
      pos += 1;
      const val = parseExpr();
      const closing = tokens[pos];
      if (!closing || closing.type !== 'paren' || closing.value !== ')') {
        throw new Error('Syntax');
      }
      pos += 1;
      return val;
    }
    throw new Error('Syntax');
  };

  const parsePower = (): number => {
    const base = parsePrimary();
    const tok = tokens[pos];
    if (tok && tok.type === 'op' && tok.value === '^') {
      pos += 1;
      const exp = parsePower();
      const res = Math.pow(base, exp);
      if (!Number.isFinite(res)) throw new Error('Math');
      return res;
    }
    return base;
  };

  const parseTerm = (): number => {
    let left = parsePower();
    while (pos < tokens.length) {
      const tok = tokens[pos];
      if (tok.type === 'op' && (tok.value === '*' || tok.value === '/')) {
        pos += 1;
        const right = parsePower();
        if (tok.value === '*') {
          left *= right;
        } else {
          if (right === 0) throw new Error('Div0');
          left /= right;
        }
      } else {
        break;
      }
    }
    return left;
  };

  const parseExpr = (): number => {
    let left = parseTerm();
    while (pos < tokens.length) {
      const tok = tokens[pos];
      if (tok.type === 'op' && (tok.value === '+' || tok.value === '-')) {
        pos += 1;
        const right = parseTerm();
        left = tok.value === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  };

  const result = parseExpr();
  if (pos !== tokens.length || !Number.isFinite(result)) {
    throw new Error('Syntax');
  }
  return result;
}

export const ScientificCalculator: React.FC<ScientificCalculatorProps> = ({
  defaultOpen = false,
  contextHint,
  simpleMode = false
}) => {
  const { tr } = useLang();
  const [open, setOpen] = useState(defaultOpen);
  const [expr, setExpr] = useState('');
  const [resultText, setResultText] = useState<string>('');
  const [errorText, setErrorText] = useState<string>('');

  const append = (val: string) => {
    setErrorText('');
    setExpr((prev) => prev + val);
  };

  const handleClear = () => {
    setExpr('');
    setResultText('');
    setErrorText('');
  };

  const handleBackspace = () => {
    setErrorText('');
    setExpr((prev) => prev.slice(0, -1));
  };

  const handleEvaluate = () => {
    if (!expr.trim()) return;
    try {
      const val = evaluateMathExpression(expr);
      const rounded = Math.round(val * 10000) / 10000;
      setResultText(String(rounded));
      setErrorText('');
    } catch (err) {
      setResultText('');
      const code = err instanceof Error ? err.message : 'Syntax';
      setErrorText(
        code === 'Div0'
          ? tr('Division par 0 impossible', 'Cannot divide by 0')
          : tr('Expression invalide', 'Invalid expression')
      );
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-900 hover:bg-sky-100 transition-colors"
      >
        <Calculator className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
        {tr('Ouvrir la calculatrice', 'Open Calculator')}
      </button>
    );
  }

  const keys: { label: string; value: string; kind?: 'op' | 'fn' | 'num' }[] = [
    { label: '(', value: '(', kind: 'fn' },
    { label: ')', value: ')', kind: 'fn' },
    { label: 'x²', value: '^2', kind: 'fn' },
    { label: 'xʸ', value: '^', kind: 'fn' },
    { label: '7', value: '7', kind: 'num' },
    { label: '8', value: '8', kind: 'num' },
    { label: '9', value: '9', kind: 'num' },
    { label: '÷', value: '/', kind: 'op' },
    { label: '4', value: '4', kind: 'num' },
    { label: '5', value: '5', kind: 'num' },
    { label: '6', value: '6', kind: 'num' },
    { label: '×', value: '*', kind: 'op' },
    { label: '1', value: '1', kind: 'num' },
    { label: '2', value: '2', kind: 'num' },
    { label: '3', value: '3', kind: 'num' },
    { label: '−', value: '-', kind: 'op' },
    { label: '0', value: '0', kind: 'num' },
    { label: '.', value: '.', kind: 'num' },
    { label: '%', value: '%', kind: 'fn' },
    { label: '+', value: '+', kind: 'op' }
  ];

  return (
    <div className="rounded-xl border border-slate-300 bg-white p-4 shadow-sm max-w-sm space-y-3 text-xs">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
        <span className="inline-flex items-center gap-1.5 font-display text-xs font-bold text-slate-900">
          <Calculator className="h-4 w-4 text-sky-700" aria-hidden="true" />
          {simpleMode
            ? tr('Calculatrice', 'Calculator')
            : tr('Calculatrice scientifique', 'Scientific Calculator')}
        </span>
        <button
          type="button"
          aria-label={tr('Fermer la calculatrice', 'Close calculator')}
          onClick={() => setOpen(false)}
          className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {contextHint && (
        <p className="rounded-lg bg-sky-50/70 px-2.5 py-1.5 text-[11px] text-sky-900">
          {contextHint}
        </p>
      )}

      {/* Display */}
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 space-y-1">
        <input
          type="text"
          aria-label={tr('Expression mathématique', 'Math expression')}
          value={expr}
          onChange={(e) => {
            setErrorText('');
            setExpr(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleEvaluate();
            }
          }}
          placeholder={
            simpleMode
              ? tr('Ex. 90 * (60 / 75)', 'e.g., 90 * (60 / 75)')
              : tr('Ex. 65 / 1.78^2', 'e.g., 65 / 1.78^2')
          }
          className="w-full bg-transparent font-mono text-sm text-slate-900 focus:outline-none"
        />
        <div className="flex items-center justify-between min-h-[22px] font-mono tabular-nums">
          <span className="text-[11px] text-slate-400">
            {errorText ? (
              <span className="text-red-700 font-semibold">{errorText}</span>
            ) : simpleMode ? (
              tr('Saisis ton calcul ou utilise le clavier', 'Enter your math or use the keypad')
            ) : (
              tr('x² pour l’exposant 2 (ex. IMC)', 'x² for squared power (e.g., BMI)')
            )}
          </span>
          {resultText && (
            <span className="text-base font-bold text-sky-800">= {resultText}</span>
          )}
        </div>
      </div>

      {/* Keypad */}
      <div className="grid grid-cols-4 gap-1.5 font-mono">
        {keys.map((k) => (
          <button
            key={k.label}
            type="button"
            onClick={() => append(k.value)}
            className={`rounded-lg py-2 text-xs font-bold transition-colors ${
              k.kind === 'op'
                ? 'bg-sky-100 text-sky-900 hover:bg-sky-200'
                : k.kind === 'fn'
                ? 'bg-slate-200 text-slate-800 hover:bg-slate-300'
                : 'border border-slate-200 bg-white text-slate-900 hover:bg-slate-50'
            }`}
          >
            {k.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-1.5 font-mono">
        <button
          type="button"
          onClick={handleClear}
          className="rounded-lg border border-red-200 bg-red-50 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
        >
          C
        </button>
        <button
          type="button"
          aria-label={tr('Effacer le dernier caractère', 'Backspace')}
          onClick={handleBackspace}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <Delete className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleEvaluate}
          className="col-span-2 rounded-lg bg-slate-900 py-2 text-xs font-bold text-white hover:bg-slate-800"
        >
          = {tr('Calculer', 'Calculate')}
        </button>
      </div>
    </div>
  );
};
