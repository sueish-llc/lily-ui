import 'temporal-polyfill/global';
import '@lily-ui/css/styles';
import { createApp, defineComponent, h, ref } from 'vue';
import {
  AlertDialog,
  Button,
  Checkbox,
  Combobox,
  DatePicker,
  Dropdown,
  DropdownItem,
  FormField,
  Input,
  Modal,
  Navbar,
  Stack,
  Text,
} from '@lily-ui/vue';
import { COUNTRIES } from './options';

const App = defineComponent(() => {
  const modal = ref(false);
  const alert = ref(false);
  const country = ref<string | null>('jp');
  return () => [
    h(Button, { onClick: () => (modal.value = true) }, () => '編集する'),
    h(Modal, { open: modal.value, title: '編集', onClose: () => (modal.value = false) }, () => [
      h(Input, { 'aria-label': '題名' }),
      h(DatePicker, { 'aria-label': '期限' }),
      h(Button, { onClick: () => (alert.value = true) }, () => '削除する'),
    ]),
    h(
      AlertDialog,
      { open: alert.value, title: '削除の確認', onClose: () => (alert.value = false) },
      {
        default: () => '削除しますか？',
        actions: () => h(Button, { onClick: () => (alert.value = false) }, () => 'はい'),
      },
    ),

    h(Dropdown, { trigger: '操作' }, () =>
      ['複製', '移動', '共有'].map((label) => h(DropdownItem, null, () => label)),
    ),

    h('form', [
      h(
        FormField,
        {
          label: '名前',
          help: '本名で入力してください',
          error: '入力してください',
          required: true,
        },
        () => h(Input, { name: 'name' }),
      ),
      h(FormField, { label: '国' }, () =>
        h(Combobox, {
          name: 'country',
          options: COUNTRIES,
          modelValue: country.value,
          'onUpdate:modelValue': (value: string | null) => (country.value = value),
        }),
      ),
      h(FormField, { label: '開始日', error: '選んでください' }, () => h(DatePicker)),
      h(FormField, { label: '規約', error: '同意してください' }, () =>
        h(Checkbox, { label: '同意する' }),
      ),
    ]),

    h(Navbar, { brand: 'Lily', toggleLabel: 'メニュー' }, () => [
      h('a', { href: '#prices' }, '料金'),
      h('button', { type: 'button' }, '検索'),
    ]),
    h(Stack, { gap: '8', 'data-testid': 'stack' }, () =>
      h(Text, { class: 'lily-mt-4' }, () => '料金表'),
    ),
  ];
});

createApp(App).mount('#root');
