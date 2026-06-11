export interface TableData {
  headers: string[];
  rows: string[][];
  alignments: ('left' | 'center' | 'right')[];
}

export function generateMarkdownTable(data: TableData): string {
  const { headers, rows, alignments } = data;

  // Calculate column widths
  const widths = headers.map((h, i) => {
    const maxDataWidth = rows.reduce((max, row) => Math.max(max, (row[i] || '').length), 0);
    return Math.max(h.length, maxDataWidth, 3);
  });

  // Generate separator line
  const separator = widths.map((w, i) => {
    const align = alignments[i] || 'left';
    if (align === 'left') return ':' + '-'.repeat(w);
    if (align === 'right') return '-'.repeat(w) + ':';
    return ':' + '-'.repeat(Math.max(w - 2, 1)) + ':';
  }).join(' | ');

  // Generate header line
  const headerLine = headers.map((h, i) => h.padEnd(widths[i])).join(' | ');

  // Generate data lines
  const dataLines = rows.map(row =>
    row.map((cell, i) => (cell || '').padEnd(widths[i])).join(' | ')
  );

  const result = '| ' + headerLine + ' |\n| ' + separator + ' |\n' + dataLines.map(line => '| ' + line + ' |').join('\n');
  return result;
}

export function createEmptyTable(cols: number, rows: number): TableData {
  return {
    headers: Array.from({ length: cols }, (_, i) => 'Col ' + (i + 1)),
    rows: Array.from({ length: rows }, () => Array(cols).fill('')),
    alignments: Array(cols).fill('left'),
  };
}

export function parseMarkdownTable(md: string): TableData | null {
  const lines = md.trim().split('\n').filter(l => l.trim());
  if (lines.length < 2) return null;

  const parseLine = (line: string) =>
    line.replace(/^\||\|$/g, '').split('|').map(cell => cell.trim());

  const headers = parseLine(lines[0]);
  const cols = headers.length;

  // Parse alignments from separator line
  const separatorCells = parseLine(lines[1]);
  const alignments = separatorCells.map(cell => {
    if (cell.startsWith(':') && cell.endsWith(':')) return 'center' as const;
    if (cell.endsWith(':')) return 'right' as const;
    return 'left' as const;
  });

  const rows = lines.slice(2).map(line => {
    const cells = parseLine(line);
    while (cells.length < cols) cells.push('');
    return cells.slice(0, cols);
  });

  return { headers, rows, alignments };
}