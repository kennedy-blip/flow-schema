package backend

import "testing"

func TestAuditDetectsMissingIndex(t *testing.T) {
  schema := Schema{Tables: []TableDef{
    {Name:"accounts",Columns:[]ColumnDef{{Name:"id",ColType:"BIGINT",IsPK:true,HasIndex:true}}},
    {Name:"events",Columns:[]ColumnDef{{Name:"id",ColType:"BIGINT",IsPK:true,HasIndex:true},{Name:"account_id",ColType:"BIGINT"}}},
  },ForeignKeys:[]ForeignKey{{Name:"fk",SourceTable:"events",SourceColumn:"account_id",TargetTable:"accounts",TargetColumn:"id",OnDelete:"RESTRICT"}}}
  issues := Audit(schema)
  if len(issues)!=1 || issues[0].RuleID!="RULE_UNINDEXED_FK" { t.Fatalf("unexpected issues: %#v",issues) }
}
