<script lang="ts" setup>
const content = useLegalContent();
</script>

<template>
  <LegalPage :document="content.legal_notice" />
</template>
