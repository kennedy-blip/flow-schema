#[cfg(test)]
mod tests {
 use crate::schema_analyzer::*;
 #[test]
 fn detects_unindexed_foreign_key() {
  let schema=Schema{tables:vec![
   TableDef{name:"accounts".into(),columns:vec![ColumnDef{name:"id".into(),col_type:"BIGINT".into(),is_pk:true,is_nullable:false,has_index:true}]},
   TableDef{name:"events".into(),columns:vec![ColumnDef{name:"id".into(),col_type:"BIGINT".into(),is_pk:true,is_nullable:false,has_index:true},ColumnDef{name:"account_id".into(),col_type:"BIGINT".into(),is_pk:false,is_nullable:false,has_index:false}]}
  ],foreign_keys:vec![ForeignKey{fk_name:"fk".into(),source_table:"events".into(),source_column:"account_id".into(),target_table:"accounts".into(),target_column:"id".into(),on_delete:"RESTRICT".into()}]};
  let issues=audit(&schema);
  assert_eq!(issues.len(),1);
  assert_eq!(issues[0].rule_id,"RULE_UNINDEXED_FK");
 }
}
