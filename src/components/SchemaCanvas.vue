<template>
  <section class="panel">
    <div class="toolbar" style="justify-content:space-between;margin-bottom:14px"><div><h2 class="panel-title">Entity relationship canvas</h2><p class="panel-subtitle">Drag table headers to arrange your schema. Relations are drawn from declared foreign keys.</p></div><span class="pill">{{ store.schema.tables.length }} TABLES · {{ store.schema.foreign_keys.length }} RELATIONS</span></div>
    <div class="canvas-wrap">
      <svg class="erd-svg" aria-hidden="true">
        <defs><marker id="fk-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#53d8e8"/></marker></defs>
        <path v-for="fk in store.schema.foreign_keys" :key="fk.fk_name" :d="pathFor(fk)" fill="none" stroke="#53d8e8" stroke-width="2" stroke-dasharray="5 5" marker-end="url(#fk-arrow)"/>
      </svg>
      <TableNode v-for="table in store.schema.tables" :key="table.id" :table="table" @move="move"/>
    </div>
  </section>
</template>
<script setup>
import TableNode from './TableNode.vue';
import {useSchemaStore} from '../composables/useSchemaStore.js';
const store=useSchemaStore();
function move(pos){store.updateTablePos(pos.id,pos.x,pos.y);}
function pathFor(fk){const a=store.schema.tables.find(t=>t.name===fk.source_table),b=store.schema.tables.find(t=>t.name===fk.target_table);if(!a||!b)return '';const x1=a.x+122,y1=a.y+65,x2=b.x+122,y2=b.y+65,curve=Math.max(50,Math.abs(x2-x1)*.45);return `M ${x1} ${y1} C ${x1+curve} ${y1}, ${x2-curve} ${y2}, ${x2} ${y2}`;}
</script>