const normalize = value => String(value || '').trim().toUpperCase().replace(/\s+/g, '');

export function auditSchema(schema) {
  const issues = [];
  const tables = new Map((schema.tables || []).map(table => [table.name, table]));
  const graph = new Map();

  for (const table of schema.tables || []) {
    const primary = table.columns.find(column => column.is_pk);
    if (!primary) issues.push(issue('RULE_MISSING_PK', 'HIGH', table.name, 'Table has no explicit primary key.', 'ALTER TABLE ' + table.name + ' ADD PRIMARY KEY (id);'));
    graph.set(table.name, []);
  }

  for (const fk of schema.foreign_keys || []) {
    const source = tables.get(fk.source_table);
    const target = tables.get(fk.target_table);
    const sourceCol = source?.columns.find(column => column.name === fk.source_column);
    const targetCol = target?.columns.find(column => column.name === fk.target_column);
    if (fk.on_delete === 'CASCADE') graph.get(fk.source_table)?.push(fk.target_table);

    if (sourceCol && !sourceCol.has_index) {
      issues.push(issue('RULE_UNINDEXED_FK', 'WARNING', source.name, 'Foreign key ' + sourceCol.name + ' is not indexed.', 'CREATE INDEX idx_' + source.name + '_' + sourceCol.name + ' ON ' + source.name + '(' + sourceCol.name + ');'));
    }
    if (sourceCol && targetCol && normalize(sourceCol.col_type) !== normalize(targetCol.col_type)) {
      issues.push(issue('RULE_FK_TYPE_MISMATCH', 'HIGH', source.name, sourceCol.name + ' (' + sourceCol.col_type + ') does not match ' + target.name + '.' + targetCol.name + ' (' + targetCol.col_type + ').', '-- Align the foreign-key and referenced column types.'));
    }
    if (sourceCol?.is_nullable && fk.on_delete === 'NO ACTION') {
      issues.push(issue('RULE_NULLABLE_FK_DELETE_POLICY', 'WARNING', source.name, 'Nullable foreign key ' + sourceCol.name + ' uses NO ACTION; SET NULL is usually safer.', 'ALTER TABLE ' + source.name + ' ADD CONSTRAINT ' + fk.fk_name + ' FOREIGN KEY (' + sourceCol.name + ') REFERENCES ' + target.name + '(' + fk.target_column + ') ON DELETE SET NULL;'));
    }
  }

  const visiting = new Set();
  const visited = new Set();
  let cycleFound = false;
  function visit(node) {
    if (visiting.has(node)) { cycleFound = true; return; }
    if (visited.has(node)) return;
    visiting.add(node);
    for (const next of graph.get(node) || []) visit(next);
    visiting.delete(node);
    visited.add(node);
  }
  for (const node of graph.keys()) visit(node);
  if (cycleFound) issues.push(issue('RULE_CASCADE_CYCLE', 'CRITICAL', 'schema', 'Circular ON DELETE CASCADE path detected.', '-- Replace one or more cascade edges with RESTRICT or SET NULL.'));
  return issues;
}

function issue(rule_id, severity, table, description, sql_remediation) {
  return { rule_id, severity, table, description, sql_remediation };
}