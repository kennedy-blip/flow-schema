import { reactive, ref, computed } from 'vue';
import { auditSchema } from '../services/SchemaAnalyzerMirror.js';
import { sqlEngine } from '../services/SqlEngine.js';
import { vault } from '../services/VaultStorage.js';

const schema = reactive({
  id:'schema_ecommerce_v1', name:'Commerce workspace',
  tables:[
    {id:'users',name:'users',x:70,y:90,columns:[{name:'id',col_type:'BIGINT',is_pk:true,is_nullable:false,has_index:true},{name:'email',col_type:'VARCHAR(255)',is_pk:false,is_nullable:false,has_index:true},{name:'tier',col_type:'VARCHAR(32)',is_pk:false,is_nullable:false,has_index:false}]},
    {id:'orders',name:'orders',x:430,y:70,columns:[{name:'id',col_type:'BIGINT',is_pk:true,is_nullable:false,has_index:true},{name:'user_id',col_type:'BIGINT',is_pk:false,is_nullable:false,has_index:false},{name:'total_cents',col_type:'INT',is_pk:false,is_nullable:false,has_index:false}]},
    {id:'order_items',name:'order_items',x:790,y:180,columns:[{name:'id',col_type:'BIGINT',is_pk:true,is_nullable:false,has_index:true},{name:'order_id',col_type:'BIGINT',is_pk:false,is_nullable:false,has_index:false},{name:'sku',col_type:'VARCHAR(64)',is_pk:false,is_nullable:false,has_index:true}]}
  ],
  foreign_keys:[
    {fk_name:'fk_orders_user',source_table:'orders',source_column:'user_id',target_table:'users',target_column:'id',on_delete:'CASCADE'},
    {fk_name:'fk_items_order',source_table:'order_items',source_column:'order_id',target_table:'orders',target_column:'id',on_delete:'CASCADE'}
  ]
});
const activeTab=ref('canvas'), theme=ref('obsidian'), previewMode=ref('desktop'), role=ref('Admin');
const queryHistory=ref([]), lastSaved=ref('Not saved yet'), notice=ref('');
sqlEngine.loadSchema(schema);
sqlEngine.insertSampleData('users',[{id:1,email:'ada@example.test',tier:'enterprise'},{id:2,email:'alan@example.test',tier:'pro'},{id:3,email:'grace@example.test',tier:'standard'}]);
sqlEngine.insertSampleData('orders',[{id:101,user_id:1,total_cents:49900},{id:102,user_id:2,total_cents:12500},{id:103,user_id:1,total_cents:8900}]);
const anomalies=computed(()=>auditSchema(schema));
function updateTablePos(id,x,y){const table=schema.tables.find(t=>t.id===id);if(table){table.x=Math.max(0,x);table.y=Math.max(0,y);}}
function applyRemediation(item){
 if(item.rule_id==='RULE_UNINDEXED_FK'){const table=schema.tables.find(t=>t.name===item.table);const col=table?.columns.find(c=>item.description.includes(c.name));if(col)col.has_index=true;}
 else if(item.rule_id==='RULE_FK_TYPE_MISMATCH') notice.value='Review the suggested type alignment in your migration before applying it.';
 else notice.value='This recommendation needs a schema review; no automatic change was made.';
}
async function saveSchema(){try{await vault.put('schemas',{id:schema.id,name:schema.name,data:JSON.parse(JSON.stringify(schema))});lastSaved.value=new Date().toLocaleTimeString();notice.value='Schema saved to this device.';}catch(e){notice.value='Local save unavailable: '+e.message;}}
async function exportSchema(){const payload=JSON.stringify(schema,null,2);const blob=new Blob([payload],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='flow-schema.json';a.click();URL.revokeObjectURL(url);}
returnStore();
function returnStore(){}
export function useSchemaStore(){return {schema,activeTab,theme,previewMode,role,queryHistory,lastSaved,notice,anomalies,updateTablePos,applyRemediation,saveSchema,exportSchema,sqlEngine};}