<template>
  <nav class="dock" aria-label="Main navigation">
    <button v-for="item in items" :key="item.id" :class="{active:active===item.id}" @click="$emit('navigate',item.id)">{{item.label}}<span v-if="item.id==='anomalies'"> · {{count}}</span></button>
  </nav>
</template>
<script setup>
defineProps({active:{type:String,required:true},count:{type:Number,default:0}});defineEmits(['navigate']);
const items=[{id:'canvas',label:'Schema'},{id:'query',label:'SQL'},{id:'anomalies',label:'Audit'},{id:'migration',label:'Migrate'},{id:'admin',label:'Admin'}];
</script>