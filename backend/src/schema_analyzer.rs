use serde::{Deserialize, Serialize};
use std::collections::{HashMap, HashSet};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ColumnDef { pub name: String, pub col_type: String, pub is_pk: bool, pub is_nullable: bool, pub has_index: bool }
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TableDef { pub name: String, pub columns: Vec<ColumnDef> }
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ForeignKey { pub fk_name: String, pub source_table: String, pub source_column: String, pub target_table: String, pub target_column: String, pub on_delete: String }
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Schema { pub tables: Vec<TableDef>, pub foreign_keys: Vec<ForeignKey> }
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct Issue { pub rule_id: String, pub severity: String, pub table: String, pub description: String }
pub fn audit(schema: &Schema) -> Vec<Issue> {
 let mut out=Vec::new(); let tables:HashMap<_,_>=schema.tables.iter().map(|t|(t.name.as_str(),t)).collect();
 let mut graph:HashMap<&str,Vec<&str>>=schema.tables.iter().map(|t|(t.name.as_str(),Vec::new())).collect();
 for t in &schema.tables { if !t.columns.iter().any(|c|c.is_pk) { out.push(Issue{rule_id:"RULE_MISSING_PK".into(),severity:"HIGH".into(),table:t.name.clone(),description:"Table has no explicit primary key.".into()}); } }
 for fk in &schema.foreign_keys {
  let src=tables.get(fk.source_table.as_str()); let tgt=tables.get(fk.target_table.as_str());
  let sc=src.and_then(|t|t.columns.iter().find(|c|c.name==fk.source_column));
  let tc=tgt.and_then(|t|t.columns.iter().find(|c|c.name==fk.target_column));
  if fk.on_delete.eq_ignore_ascii_case("CASCADE") { if let Some(edges)=graph.get_mut(fk.source_table.as_str()) { edges.push(fk.target_table.as_str()); } }
  if let (Some(t),Some(c))=(src,sc) { if !c.has_index { out.push(Issue{rule_id:"RULE_UNINDEXED_FK".into(),severity:"WARNING".into(),table:t.name.clone(),description:format!("Foreign key {} is not indexed.",c.name)}); } }
  if let (Some(t),Some(c),Some(parent))=(src,sc,tc) { if c.col_type.trim().to_uppercase()!=parent.col_type.trim().to_uppercase() { out.push(Issue{rule_id:"RULE_FK_TYPE_MISMATCH".into(),severity:"HIGH".into(),table:t.name.clone(),description:format!("{} type does not match referenced column.",c.name)}); } }
  if let (Some(t),Some(c))=(src,sc) { if c.is_nullable && fk.on_delete.eq_ignore_ascii_case("NO ACTION") { out.push(Issue{rule_id:"RULE_NULLABLE_FK_DELETE_POLICY".into(),severity:"WARNING".into(),table:t.name.clone(),description:format!("Nullable foreign key {} uses NO ACTION.",c.name)}); } }
 }
 let mut visiting=HashSet::new(); let mut visited=HashSet::new(); let mut cycle=false;
 fn visit<'a>(n:&'a str,g:&HashMap<&'a str,Vec<&'a str>>,vis:&mut HashSet<&'a str>,done:&mut HashSet<&'a str>,cycle:&mut bool) { if vis.contains(n) {*cycle=true;return} if done.contains(n){return} vis.insert(n); if let Some(edges)=g.get(n){for next in edges{visit(next,g,vis,done,cycle)}} vis.remove(n);done.insert(n); }
 for n in graph.keys(){visit(n,&graph,&mut visiting,&mut visited,&mut cycle);}
 if cycle { out.push(Issue{rule_id:"RULE_CASCADE_CYCLE".into(),severity:"CRITICAL".into(),table:"schema".into(),description:"Circular ON DELETE CASCADE path detected.".into()}); }
 out
}
