<template>
  <section class="panel"><h2 class="panel-title">Relational integrity audit</h2><p class="panel-subtitle">Five structural checks run locally against the active schema.</p>
    <div v-if="!store.anomalies.length" class="empty">✓ No structural anomalies detected.</div>
    <article v-for="item in store.anomalies" :key="item.rule_id+item.table+item.description" class="issue">
      <div style="min-width:0"><div class="toolbar"><span class="severity">{{item.severity}}</span><span class="pill">{{item.rule_id}}</span><span class="pill">{{item.table}}</span></div><p>{{item.description}}</p><pre class="code">{{item.sql_remediation}}</pre></div>
      <button class="btn" @click="store.applyRemediation(item)">Apply safe fix</button>
    </article>
    <p v-if="store.notice" class="notice">{{store.notice}}</p>
  </section>
</template>
<script setup>
import {useSchemaStore} from '../composables/useSchemaStore.js';const store=useSchemaStore();
</script>