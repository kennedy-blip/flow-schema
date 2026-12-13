<template>
  <article class="table-card" :style="{left:table.x+'px',top:table.y+'px'}">
    <header @pointerdown="startDrag" @pointermove="moveDrag" @pointerup="stopDrag" @pointercancel="stopDrag" @lostpointercapture="stopDrag">
      <span>▤ &nbsp;{{ table.name }}</span><span class="pill">{{ table.columns.length }} COL</span>
    </header>
    <div v-for="column in table.columns" :key="column.name" class="column">
      <span class="key">{{ column.is_pk?'PK':column.has_index?'IDX':'—' }}</span>
      <span>{{ column.name }}</span><small>{{ column.col_type }}</small>
    </div>
  </article>
</template>
<script setup>
const props=defineProps({table:{type:Object,required:true}});
const emit=defineEmits(['move']);
let active=false,offset={x:0,y:0};
function startDrag(event){if(event.button!==0)return;active=true;event.currentTarget.setPointerCapture(event.pointerId);offset={x:event.clientX-props.table.x,y:event.clientY-props.table.y};}
function moveDrag(event){if(active)emit('move',{id:props.table.id,x:event.clientX-offset.x,y:event.clientY-offset.y});}
function stopDrag(){active=false;}
</script>