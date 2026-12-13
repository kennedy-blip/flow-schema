export class SqlEngine {
  constructor() { this.tables = new Map(); }
  loadSchema(schema) {
    this.tables.clear();
    for (const table of schema.tables || []) this.tables.set(table.name.toLowerCase(), { columns: table.columns.map(c => c.name), rows: [] });
  }
  insertSampleData(name, rows) { const table = this.tables.get(name.toLowerCase()); if (table) table.rows.push(...rows.map(row => ({ ...row }))); }
  execute(sql) {
    const started = performance.now();
    const statement = String(sql).trim().replace(/;$/, '');
    let result;
    if (/^SELECT\b/i.test(statement)) result = this.select(statement);
    else if (/^INSERT\b/i.test(statement)) result = this.insert(statement);
    else if (/^UPDATE\b/i.test(statement)) result = this.update(statement);
    else throw new Error('Supported statements: SELECT, INSERT and UPDATE.');
    return { ...result, rowCount: result.rows.length, executionTimeMs: Number((performance.now() - started).toFixed(3)) };
  }
  select(sql) {
    const match = sql.match(/^SELECT\s+(.+?)\s+FROM\s+([\w]+)(?:\s+WHERE\s+(.+?))?(?:\s+ORDER\s+BY\s+([\w]+)(?:\s+(ASC|DESC))?)?$/i);
    if (!match) throw new Error('Use SELECT columns FROM table with optional WHERE and ORDER BY.');
    const [, projection, name, where, order, direction] = match;
    const table = this.getTable(name);
    let rows = table.rows.filter(row => !where || this.matches(row, where));
    if (order) rows = [...rows].sort((a,b) => a[order] < b[order] ? -1 : a[order] > b[order] ? 1 : 0);
    if (order && direction?.toUpperCase() === 'DESC') rows.reverse();
    const columns = projection.trim() === '*' ? table.columns : projection.split(',').map(c => c.trim().split(/\s+AS\s+/i)[0].split('.').pop());
    return { columns, rows: rows.map(row => Object.fromEntries(columns.map(col => [col, row[col] ?? null]))) };
  }
  insert(sql) {
    const match = sql.match(/^INSERT\s+INTO\s+(\w+)\s*\(([^)]+)\)\s*VALUES\s*\((.+)\)$/i);
    if (!match) throw new Error('Use INSERT INTO table (columns) VALUES (values).');
    const table = this.getTable(match[1]);
    const columns = match[2].split(',').map(v => v.trim());
    const values = splitValues(match[3]).map(parseValue);
    if (columns.length !== values.length) throw new Error('Column/value count mismatch.');
    const row = Object.fromEntries(columns.map((col,i) => [col, values[i]]));
    table.rows.push(row);
    return { columns, rows: [row] };
  }
  update(sql) {
    const match = sql.match(/^UPDATE\s+(\w+)\s+SET\s+(\w+)\s*=\s*(.+?)(?:\s+WHERE\s+(.+))?$/i);
    if (!match) throw new Error('Use UPDATE table SET column = value with optional WHERE.');
    const [, name, column, raw, where] = match;
    const table = this.getTable(name);
    const value = parseValue(raw);
    const rows = table.rows.filter(row => !where || this.matches(row, where));
    rows.forEach(row => { row[column] = value; });
    return { columns: table.columns, rows: rows.map(row => ({ ...row })) };
  }
  matches(row, clause) {
    const match = clause.match(/^([\w.]+)\s*(=|!=|<>|>=|<=|>|<)\s*(.+)$/);
    if (!match) throw new Error('WHERE supports a single comparison condition.');
    const [, field, operator, raw] = match;
    const left = row[field.split('.').pop()], right = parseValue(raw);
    return ({ '=': left == right, '!=': left != right, '<>': left != right, '>': left > right, '<': left < right, '>=': left >= right, '<=': left <= right })[operator];
  }
  getTable(name) { const table = this.tables.get(name.toLowerCase()); if (!table) throw new Error('Table "' + name + '" does not exist.'); return table; }
}
function splitValues(value) { return value.match(/'(?:[^']|'')*'|"(?:[^"]|"")*"|[^,]+/g).map(v => v.trim()); }
function parseValue(value) { const v = value.trim(); if (/^'.*'$/.test(v) || /^".*"$/.test(v)) return v.slice(1,-1).replace(/''/g, "'"); if (/^null$/i.test(v)) return null; if (/^(true|false)$/i.test(v)) return /^true$/i.test(v); if (v !== '' && Number.isFinite(Number(v))) return Number(v); return v; }
if (!Array.prototype.reverseIf) Object.defineProperty(Array.prototype, 'reverseIf', { value(direction) { return direction?.toUpperCase() === 'DESC' ? this.reverse() : this; }, enumerable: false });
export const sqlEngine = new SqlEngine();