import test from 'node:test';
import assert from 'node:assert/strict';
import { SqlEngine } from './SqlEngine.js';
import { auditSchema } from './SchemaAnalyzerMirror.js';

test('SQL sandbox filters and sorts rows',()=>{
 const engine=new SqlEngine();
 engine.loadSchema({tables:[{name:'users',columns:[{name:'id'},{name:'name'},{name:'tier'}]}]});
 engine.insertSampleData('users',[{id:1,name:'Ada',tier:'pro'},{id:2,name:'Grace',tier:'enterprise'}]);
 const result=engine.execute("SELECT id, name FROM users WHERE tier = 'enterprise' ORDER BY id DESC");
 assert.deepEqual(result.rows,[{id:2,name:'Grace'}]);
 assert.equal(result.rowCount,1);
});

test('SQL sandbox inserts and updates rows',()=>{
 const engine=new SqlEngine();
 engine.loadSchema({tables:[{name:'users',columns:[{name:'id'},{name:'name'}]}]});
 engine.execute("INSERT INTO users (id, name) VALUES (7, 'Lin')");
 const updated=engine.execute("UPDATE users SET name = 'Lovelace' WHERE id = 7");
 assert.equal(updated.rows[0].name,'Lovelace');
});

test('analyzer reports an unindexed foreign key',()=>{
 const schema={tables:[
  {name:'parents',columns:[{name:'id',col_type:'BIGINT',is_pk:true,has_index:true}]},
  {name:'children',columns:[{name:'id',col_type:'BIGINT',is_pk:true,has_index:true},{name:'parent_id',col_type:'BIGINT',is_pk:false,is_nullable:false,has_index:false}]}
 ],foreign_keys:[{fk_name:'fk_child_parent',source_table:'children',source_column:'parent_id',target_table:'parents',target_column:'id',on_delete:'RESTRICT'}]};
 assert.deepEqual(auditSchema(schema).map(issue=>issue.rule_id),['RULE_UNINDEXED_FK']);
});
