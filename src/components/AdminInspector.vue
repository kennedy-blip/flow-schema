<template>
  <section class="panel"><h2 class="panel-title">Workspace administration</h2><p class="panel-subtitle">Local workspace status, access profile and portable schema data.</p>
    <div class="stat-row">
      <div class="stat"><div class="stat-label">Workspace</div><div class="stat-value" style="font-size:17px">LOCAL</div></div>
      <div class="stat"><div class="stat-label">Analyzer</div><div class="stat-value" style="font-size:17px">ACTIVE</div></div>
      <div class="stat"><div class="stat-label">TypeScript</div><div class="stat-value" style="font-size:17px">0.0%</div></div>
      <div class="stat"><div class="stat-label">Last save</div><div class="stat-value" style="font-size:14px">{{store.lastSaved}}</div></div>
    </div>
    <div class="form-grid"><label class="field">Workspace role<select v-model="store.role"><option>Standard</option><option>Pro</option><option>Admin</option></select></label><label class="field">Appearance<select v-model="store.theme"><option value="obsidian">Obsidian</option><option value="daylight">Daylight</option><option value="amber">Amber</option><option value="eco">Eco</option></select></label></div>
    <div class="toolbar" style="margin-top:18px"><button class="btn primary" @click="store.saveSchema">Save to this device</button><button class="btn" @click="store.exportSchema">Export schema JSON</button></div>
    <p v-if="store.notice" class="notice" style="margin-top:14px">{{store.notice}}</p>
    <div class="notice" style="margin-top:18px">The query sandbox uses sample rows stored only in memory for demonstration. No database server is connected. Do not treat the sample dataset as production data.</div>
  </section>
</template>
<script setup>
import {useSchemaStore} from '../composables/useSchemaStore.js';const store=useSchemaStore();
</script>