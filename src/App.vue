<template>
  <div class="app-shell" :data-theme="store.theme">
    <header class="topbar"><div class="brand"><div class="brand-mark">F</div><div><div class="brand-name">FLOW-SCHEMA</div><div class="brand-sub">RELATIONAL ARCHITECT · BUILD 66</div></div></div>
      <div class="top-actions"><button class="btn subtle" @click="gateOpen=true">Runtime</button><button class="btn" @click="store.saveSchema">Save</button><button class="btn primary" @click="apkOpen=true">Android APK</button></div>
    </header>
    <main class="workspace">
      <div class="page-head"><div><div class="eyebrow">DATABASE DESIGN ENVIRONMENT</div><h1>{{titles[store.activeTab]}}</h1><p>Design, inspect, query and migrate relational structures — locally and offline-ready.</p></div><div class="toolbar"><span class="pill">OFFLINE-FIRST</span><span class="pill">ZERO TYPESCRIPT</span><span class="pill">LOCAL SANDBOX</span></div></div>
      <div class="stat-row"><div class="stat"><div class="stat-label">Tables</div><div class="stat-value">{{store.schema.tables.length}}</div></div><div class="stat"><div class="stat-label">Relationships</div><div class="stat-value">{{store.schema.foreign_keys.length}}</div></div><div class="stat"><div class="stat-label">Detected issues</div><div class="stat-value" :class="{'danger':store.anomalies.length}">{{store.anomalies.length}}</div></div><div class="stat"><div class="stat-label">Workspace mode</div><div class="stat-value" style="font-size:16px">LOCAL</div></div></div>
      <SchemaCanvas v-if="store.activeTab==='canvas'"/>
      <QueryEditor v-else-if="store.activeTab==='query'"/>
      <AnomalyInspector v-else-if="store.activeTab==='anomalies'"/>
      <MigrationStudio v-else-if="store.activeTab==='migration'"/>
      <AdminInspector v-else/>
    </main>
    <NavigationDock :active="store.activeTab" :count="store.anomalies.length" @navigate="store.activeTab=$event"/>
    <HardwareGatekeeper v-if="gateOpen" @close="gateOpen=false"/>
    <ApkDownloadModal v-if="apkOpen" @close="apkOpen=false"/>
  </div>
</template>
<script setup>
import {ref} from 'vue';import {useSchemaStore} from './composables/useSchemaStore.js';
import SchemaCanvas from './components/SchemaCanvas.vue';import QueryEditor from './components/QueryEditor.vue';import AnomalyInspector from './components/AnomalyInspector.vue';import AdminInspector from './components/AdminInspector.vue';import NavigationDock from './components/NavigationDock.vue';import HardwareGatekeeper from './components/HardwareGatekeeper.vue';import ApkDownloadModal from './components/ApkDownloadModal.vue';import MigrationStudio from './components/MigrationStudio.vue';
const store=useSchemaStore(),gateOpen=ref(false),apkOpen=ref(false);
const titles={canvas:'Schema canvas',query:'SQL query studio',anomalies:'Integrity inspector',migration:'Migration studio',admin:'Workspace settings'};
</script>