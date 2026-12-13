package backend

import (
  "strings"
)

type ColumnDef struct { Name string `json:"name"`; ColType string `json:"col_type"`; IsPK bool `json:"is_pk"`; IsNullable bool `json:"is_nullable"`; HasIndex bool `json:"has_index"` }
type TableDef struct { Name string `json:"name"`; Columns []ColumnDef `json:"columns"` }
type ForeignKey struct { Name string `json:"fk_name"`; SourceTable string `json:"source_table"`; SourceColumn string `json:"source_column"`; TargetTable string `json:"target_table"`; TargetColumn string `json:"target_column"`; OnDelete string `json:"on_delete"` }
type Schema struct { Tables []TableDef `json:"tables"`; ForeignKeys []ForeignKey `json:"foreign_keys"` }
type Issue struct { RuleID string `json:"rule_id"`; Severity string `json:"severity"`; Table string `json:"table"`; Description string `json:"description"` }
func Audit(schema Schema) []Issue {
  out := []Issue{}
  tables := map[string]TableDef{}
  for _, t := range schema.Tables { tables[t.Name] = t; found := false; for _, c := range t.Columns { if c.IsPK { found = true } }; if !found { out = append(out, Issue{"RULE_MISSING_PK","HIGH",t.Name,"Table has no explicit primary key."}) } }
  graph := map[string][]string{}
  for _, t := range schema.Tables { graph[t.Name] = []string{} }
  for _, fk := range schema.ForeignKeys {
    src, sok := tables[fk.SourceTable]; tgt, tok := tables[fk.TargetTable]
    var sc, tc *ColumnDef
    for i := range src.Columns { if src.Columns[i].Name == fk.SourceColumn { sc = &src.Columns[i] } }
    for i := range tgt.Columns { if tgt.Columns[i].Name == fk.TargetColumn { tc = &tgt.Columns[i] } }
    if strings.EqualFold(fk.OnDelete,"CASCADE") { graph[fk.SourceTable] = append(graph[fk.SourceTable],fk.TargetTable) }
    if sok && sc != nil && !sc.HasIndex { out = append(out, Issue{"RULE_UNINDEXED_FK","WARNING",src.Name,"Foreign key "+sc.Name+" is not indexed."}) }
    if sok && tok && sc != nil && tc != nil && strings.ToUpper(strings.TrimSpace(sc.ColType)) != strings.ToUpper(strings.TrimSpace(tc.ColType)) { out = append(out, Issue{"RULE_FK_TYPE_MISMATCH","HIGH",src.Name,sc.Name+" type does not match referenced column."}) }
    if sc != nil && sc.IsNullable && strings.EqualFold(fk.OnDelete,"NO ACTION") { out = append(out, Issue{"RULE_NULLABLE_FK_DELETE_POLICY","WARNING",src.Name,"Nullable foreign key "+sc.Name+" uses NO ACTION."}) }
  }
  visiting, visited, cycle := map[string]bool{}, map[string]bool{}, false
  var visit func(string)
  visit = func(n string) { if visiting[n] { cycle = true; return }; if visited[n] { return }; visiting[n]=true; for _, next := range graph[n] { visit(next) }; visiting[n]=false; visited[n]=true }
  for n := range graph { visit(n) }
  if cycle { out = append(out, Issue{"RULE_CASCADE_CYCLE","CRITICAL","schema","Circular ON DELETE CASCADE path detected."}) }
  return out
}