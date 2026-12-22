<script setup lang="ts">
import { ref } from 'vue';
import { Button, FormField, Input, Switch } from '@lily-ui/vue';
import type { HomeCopy } from '../../i18n/home';

defineProps<{ copy: HomeCopy['form'] }>();
const news = ref(true);
</script>

<template>
  <FormField :label="copy.email">
    <Input type="email" autocomplete="off" />
  </FormField>
  <Switch v-model="news" :label="copy.news" />
  <Button>{{ copy.save }}</Button>
</template>
