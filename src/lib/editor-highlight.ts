import React from 'react';

export interface HighlightConfig {
  keywords: string[];
  tokens: Record<string, string>;
}

export const LANGUAGE_CONFIG: Record<string, HighlightConfig> = {
  python: { keywords: ['def','class','import','from','as','if','elif','else','for','while','try','except','finally','with','async','await','return','yield','lambda','pass','break','continue','in','is','not','and','or','True','False','None','self','super'], tokens: {} },
  javascript: { keywords: ['const','let','var','function','return','if','else','for','while','try','catch','finally','import','export','from','as','async','await','class','extends','new','this','super','true','false','null','undefined'], tokens: {} },
  json: { keywords: [], tokens: {} },
  yaml: { keywords: [], tokens: {} },
  markdown: { keywords: [], tokens: {} },
};

export function getLanguageConfig(lang: string): HighlightConfig {
  return LANGUAGE_CONFIG[lang] || LANGUAGE_CONFIG.python;
}

export function getLanguageFromFilename(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'py': return 'python';
    case 'js': case 'ts': case 'jsx': case 'tsx': return 'javascript';
    case 'json': return 'json';
    case 'md': return 'markdown';
    case 'yaml': case 'yml': return 'yaml';
    case 'sh': case 'bash': return 'bash';
    default: return 'python';
  }
}

function simpleHighlight(line: string): Array<{text: string; style: React.CSSProperties}> {
  const tokens: Array<{text: string; style: React.CSSProperties}> = [];
  let remaining = line;
  
  while (remaining) {
    if (remaining.startsWith('#') || remaining.startsWith('//')) {
      tokens.push({ text: remaining, style: { color: '#666666', fontStyle: 'italic' } });
      break;
    }
    
    if (remaining.startsWith('"""') || remaining.startsWith("'''")) {
      const endIdx = remaining.indexOf(remaining.slice(0, 3), 3);
      if (endIdx !== -1) {
        const str = remaining.slice(0, endIdx + 3);
        tokens.push({ text: str, style: { color: '#00ffcc' } });
        remaining = remaining.slice(endIdx + 3);
        continue;
      }
    }
    
    if (remaining.startsWith('"') || remaining.startsWith("'")) {
      const quote = remaining[0];
      let idx = 1;
      let escaped = false;
      while (idx < remaining.length) {
        if (remaining[idx] === quote && !escaped) break;
        escaped = remaining[idx] === '\\' && !escaped;
        idx++;
      }
      if (idx < remaining.length) {
        const str = remaining.slice(0, idx + 1);
        tokens.push({ text: str, style: { color: '#00ffcc' } });
        remaining = remaining.slice(idx + 1);
        continue;
      }
    }
    
    const kw = ['def','class','import','from','as','if','elif','else','for','while','try','except','finally','with','async','await','return','yield','lambda','pass','break','continue','in','is','not','and','or','True','False','None','self','super','const','let','var','function','return','if','else','for','while','try','catch','finally','import','export','from','as','async','await','class','extends','new','this','super','true','false','null','undefined'];
    let matched = false;
    for (const k of kw) {
      if (remaining.startsWith(k) && (remaining.length === k.length || !/[a-zA-Z0-9_$]/.test(remaining[k.length]))) {
        tokens.push({ text: k, style: { color: '#ff6600', fontWeight: 'bold' } });
        remaining = remaining.slice(k.length);
        matched = true;
        break;
      }
    }
    if (matched) continue;
    
    const funcMatch = remaining.match(/^[a-zA-Z_$][a-zA-Z0-9_$]*\s*(?=\()/);
    if (funcMatch) {
      tokens.push({ text: funcMatch[0], style: { color: '#0099ff' } });
      remaining = remaining.slice(funcMatch[0].length);
      continue;
    }
    
    const numMatch = remaining.match(/^\d+(\.\d+)?/);
    if (numMatch) {
      tokens.push({ text: numMatch[0], style: { color: '#ffcc00' } });
      remaining = remaining.slice(numMatch[0].length);
      continue;
    }
    
    tokens.push({ text: remaining[0], style: { color: '#f0f0f0' } });
    remaining = remaining.slice(1);
  }
  return tokens;
}

export function highlightLine(line: string, config: HighlightConfig): Array<{text: string; style: React.CSSProperties}> {
  return simpleHighlight(line);
}

export function highlightCode(code: string, language: string): React.ReactNode[] {
  const lines = code.split('\n');
  const result: React.ReactNode[] = [];
  for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    const line = lines[lineIndex];
    const highlighted = simpleHighlight(line);
    const spans: React.ReactNode[] = [];
    for (let i = 0; i < highlighted.length; i++) {
      const token = highlighted[i];
      spans.push(React.createElement('span', { key: i, style: token.style }, token.text));
    }
    result.push(
      React.createElement('div', { key: lineIndex, className: 'flex' },
        React.createElement('span', { className: 'w-8 text-right pr-3 text-smith-textMuted/50 select-none font-mono text-xs' }, lineIndex + 1),
        React.createElement('span', { className: 'flex-1' }, ...spans)
      )
    );
  }
  return result;
}