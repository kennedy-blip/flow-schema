<template>
  <div class="query-layout">
    <section class="panel"><div class="toolbar" style="justify-content:space-between"><div><h2 class="panel-title">SQL workspace</h2><p class="panel-subtitle">Local in-memory execution · SELECT, INSERT, UPDATE</p></div><button class="btn primary" @click="run">▶ Run query</button></div>
      <textarea v-model="query" class="sql-editor" spellcheck="false" aria-label="SQL query editor"></textarea>
      <div class="toolbar" style="margin-top:10px"><button class="btn subtle" @click="query='SELECT id, email, tier FROM users WHERE tier = \'enterprise\';'">Load SELECT</button><button class="btn subtle" @click="query='SELECT id, user_id, total_cents FROM orders ORDER BY total_cents DESC;'">Load sort</button></div>
      <p v-if="error" class="danger">{{ error }}</p>
    </section>
    <section class="panel"><div class="toolbar" style="justify-content:space-between"><div><h2 class="panel-title">Execution result</h2><p class="panel-subtitle">{{ result?result.rowCount+' rows · '+result.executionTimeMs+' ms':'Run a query to inspect results.' }}</p></div><span class="pill">LOCAL ONLY</span></div>
      <div v-if="result" class="result-wrap"><table><thead><tr><th v-for="col in result.columns" :key="col">{{col}}</th></tr></thead><tbody><tr v-for="(row,i) in result.rows" :key="i"><td v-for="col in result.columns" :key="col">{{row[col]??'NULL'}}</td></tr></tbody></table><p v-if="!result.rows.length" class="muted">Query completed with no matching rows.</p></div>
      <div v-else class="empty">Your query output will appear here.</div>
    </section>
  </div>
</template>
<script setup>
import {ref} from 'vue';import {useSchemaStore} from '../composables/useSchemaStore.js';
const store=useSchemaStore();const query=ref("SELECT id, email, tier FROM users WHERE tier = 'enterprise';"),result=ref(null),error=ref('');
function run(){try{result.value=store.sqlEngine.execute(query.value);error.value='';store.queryHistory.unshift({sql:query.value,at:Date.now()});}catch(e){error.value=e.message;result.value=null;}}
run();
</script>