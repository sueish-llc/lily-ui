<!-- A form with checks and a confirmation. The entry imports '@lily-ui/css/styles' and has <LocaleProvider locale="ja"> around it. -->
<script setup lang="ts">
import { computed, nextTick, reactive, ref } from 'vue';
import {
  AlertDialog,
  Button,
  Container,
  ErrorSummary,
  FormField,
  Heading,
  Input,
  Select,
  Stack,
  useToast,
} from '@lily-ui/vue';
import './booking-form.css';

const TIMES = ['10:00', '10:30', '11:00', '11:30'];

const form = reactive({ name: '', time: '' });
const errors = reactive({ name: '', time: '' });
const confirming = ref(false);
const { toast } = useToast();

const summary = computed(() =>
  Object.entries(errors)
    .filter(([, message]) => message)
    .map(([field, message]) => ({ targetId: `booking-${field}`, message })),
);

async function submit() {
  errors.name = form.name.trim() ? '' : 'お名前を入力してください';
  errors.time = form.time ? '' : '希望時間を選んでください';
  if (summary.value.length === 0) {
    confirming.value = true;
    return;
  }
  // ErrorSummary takes focus only when it appears, so move it there after every failed submit.
  await nextTick();
  document.getElementById('booking-errors')?.focus();
}

function confirm() {
  confirming.value = false;
  toast({ status: 'success', message: '予約を受け付けました' });
}
</script>

<template>
  <Container as="main" class="booking">
    <Heading :level="1">診療の予約</Heading>
    <ErrorSummary id="booking-errors" title="入力内容を確認してください" :errors="summary" />

    <Stack as="form" gap="4" novalidate @submit.prevent="submit">
      <FormField label="お名前" control-id="booking-name" :error="errors.name" required>
        <Input v-model="form.name" autocomplete="name" />
      </FormField>
      <FormField label="希望時間" control-id="booking-time" :error="errors.time" required>
        <Select v-model="form.time">
          <option value="">選んでください</option>
          <option v-for="time in TIMES" :key="time">{{ time }}</option>
        </Select>
      </FormField>
      <Button type="submit" size="lg" block>予約内容を確認する</Button>
    </Stack>

    <!-- Cancel comes first, because the dialog focuses its first control. -->
    <AlertDialog :open="confirming" title="この内容で予約しますか？" @close="confirming = false">
      {{ form.name }} さま、{{ form.time }} からのご予約です。
      <template #actions>
        <Button variant="outline" @click="confirming = false">戻る</Button>
        <Button @click="confirm">予約を確定する</Button>
      </template>
    </AlertDialog>
  </Container>
</template>
