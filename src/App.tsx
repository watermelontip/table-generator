import { useState, useMemo, useCallback } from 'react';
import { Header } from './components/Header';
import { generateMarkdownTable, createEmptyTable } from './lib/generator';
import type { TableData } from './lib/generator';

function App() {
  const [table, setTable] = useState<TableData>(() => createEmptyTable(3, 3));
  const [copied, setCopied] = useState(false);

  const markdown = useMemo(() => generateMarkdownTable(table), [table]);

  const updateHeader = useCallback((index: number, value: string) => {
    setTable(prev => {
      const headers = [...prev.headers];
      headers[index] = value;
      return { ...prev, headers };
    });
  }, []);

  const updateCell = useCallback((row: number, col: number, value: string) => {
    setTable(prev => {
      const rows = prev.rows.map((r, i) => i === row ? r.map((c, j) => j === col ? value : c) : [...r]);
      return { ...prev, rows };
    });
  }, []);

  const toggleAlignment = useCallback((col: number) => {
    setTable(prev => {
      const alignments = [...prev.alignments];
      const current = alignments[col] || 'left';
      alignments[col] = current === 'left' ? 'center' : current === 'center' ? 'right' : 'left';
      return { ...prev, alignments };
    });
  }, []);

  const addRow = useCallback(() => {
    setTable(prev => ({ ...prev, rows: [...prev.rows, Array(prev.headers.length).fill('')] }));
  }, []);

  const addCol = useCallback(() => {
    setTable(prev => ({
      headers: [...prev.headers, 'Col ' + (prev.headers.length + 1)],
      rows: prev.rows.map(row => [...row, '']),
      alignments: [...prev.alignments, 'left'],
    }));
  }, []);

  const removeRow = useCallback((index: number) => {
    setTable(prev => ({ ...prev, rows: prev.rows.filter((_, i) => i !== index) }));
  }, []);

  const removeCol = useCallback((index: number) => {
    setTable(prev => ({
      headers: prev.headers.filter((_, i) => i !== index),
      rows: prev.rows.map(row => row.filter((_, i) => i !== index)),
      alignments: prev.alignments.filter((_, i) => i !== index),
    }));
  }, []);

  const handleCopy = useCallback(async () => {
    try { await navigator.clipboard.writeText(markdown); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  }, [markdown]);

  const alignIcon = (align: string) => align === 'left' ? '⪫' : align === 'center' ? '⫿' : '⪮';

  return (
    <div className="min-h-screen bg-dark-50 dark:bg-dark-950">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-primary-400 via-accent-400 to-primary-400 bg-clip-text text-transparent mb-3">{'Markdown 表格生成器'}</h2>
          <p className="text-dark-500 dark:text-dark-400 max-w-xl mx-auto">{'可视化编辑表格，实时生成 Markdown 代码'}</p>
        </div>

        {/* Toolbar */}
        <div className="glass-card p-4 sm:p-6 mb-6 animate-fade-in">
          <div className="flex flex-wrap items-center gap-3">
            <button onClick={addCol} className="px-3 py-2 text-xs rounded-lg bg-primary-500 hover:bg-primary-600 text-white transition-colors">{'+ 添加列'}</button>
            <button onClick={addRow} className="px-3 py-2 text-xs rounded-lg bg-primary-500 hover:bg-primary-600 text-white transition-colors">{'+ 添加行'}</button>
            <div className="flex-1" />
            <span className="text-xs text-dark-400">{table.headers.length + ' 列 × ' + table.rows.length + ' 行'}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Table editor */}
          <div className="glass-card p-4 sm:p-6 animate-fade-in overflow-x-auto">
            <h3 className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-4">{'表格编辑'}</h3>
            <table className="w-full">
              <thead>
                <tr>
                  {table.headers.map((h, i) => (
                    <th key={i} className="p-1">
                      <div className="flex items-center gap-1">
                        <input type="text" value={h} onChange={(e) => updateHeader(i, e.target.value)}
                          className="flex-1 px-2 py-1 rounded bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-700 text-xs font-medium text-dark-800 dark:text-dark-200 outline-none focus:border-primary-500 transition-all" />
                        <button onClick={() => toggleAlignment(i)} className="w-6 h-6 flex items-center justify-center text-xs text-dark-400 hover:text-primary-500 transition-colors" title={'对齐: ' + (table.alignments[i] || 'left')}>
                          {alignIcon(table.alignments[i] || 'left')}
                        </button>
                        {table.headers.length > 1 && (
                          <button onClick={() => removeCol(i)} className="w-6 h-6 flex items-center justify-center text-xs text-dark-400 hover:text-red-500 transition-colors">×</button>
                        )}
                      </div>
                    </th>
                  ))}
                  <th className="w-8"></th>
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td key={ci} className="p-1">
                        <input type="text" value={cell} onChange={(e) => updateCell(ri, ci, e.target.value)}
                          className="w-full px-2 py-1 rounded bg-dark-50 dark:bg-dark-900 border border-dark-200 dark:border-dark-700 text-xs text-dark-800 dark:text-dark-200 outline-none focus:border-primary-500 transition-all" />
                      </td>
                    ))}
                    <td className="p-1">
                      {table.rows.length > 1 && (
                        <button onClick={() => removeRow(ri)} className="w-6 h-6 flex items-center justify-center text-xs text-dark-400 hover:text-red-500 transition-colors">×</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Markdown output */}
          <div className="glass-card p-4 sm:p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-dark-600 dark:text-dark-300">{'Markdown 输出'}</h3>
              <button onClick={handleCopy}
                className={'px-3 py-1.5 text-xs rounded-lg transition-all ' + (copied ? 'bg-green-500 text-white' : 'bg-primary-500 hover:bg-primary-600 text-white')}>
                {copied ? '✓ 已复制' : '复制代码'}
              </button>
            </div>
            <pre className="p-4 rounded-lg bg-dark-900 dark:bg-dark-950 border border-dark-700 dark:border-dark-800 overflow-x-auto">
              <code className="text-sm font-mono text-dark-200 whitespace-pre">{markdown}</code>
            </pre>

            {/* Preview */}
            <div className="mt-4">
              <h4 className="text-xs text-dark-400 dark:text-dark-500 mb-2">{'预览效果:'}</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-dark-200 dark:border-dark-700">
                      {table.headers.map((h, i) => (
                        <th key={i} className={'py-2 px-3 font-medium text-dark-700 dark:text-dark-300 text-' + (table.alignments[i] || 'left')}>{h || '(空)'}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {table.rows.map((row, ri) => (
                      <tr key={ri} className="border-b border-dark-100 dark:border-dark-800">
                        {row.map((cell, ci) => (
                          <td key={ci} className={'py-2 px-3 text-dark-600 dark:text-dark-400 text-' + (table.alignments[ci] || 'left')}>{cell || '(空)'}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <footer className="text-center py-8 border-t border-dark-200 dark:border-dark-800">
          <p className="text-xs text-dark-400 dark:text-dark-500">
            TableGenerator — Markdown {'表格生成器'} ·{' '}
            <a href="https://github.com/watermelontip/table-generator" target="_blank" rel="noopener noreferrer" className="text-primary-500 hover:text-primary-400 transition-colors">GitHub</a>
          </p>
        </footer>
      </main>
    </div>
  );
}
export default App;