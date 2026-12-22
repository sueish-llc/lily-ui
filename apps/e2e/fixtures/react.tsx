import 'temporal-polyfill/global';
import '@lily-ui/css/styles';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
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
} from '@lily-ui/react';
import { COUNTRIES } from './options';

function App() {
  const [modal, setModal] = useState(false);
  const [alert, setAlert] = useState(false);
  return (
    <>
      <Button onClick={() => setModal(true)}>編集する</Button>
      <Modal open={modal} onClose={() => setModal(false)} title="編集">
        <Input aria-label="題名" />
        <DatePicker aria-label="期限" />
        <Button onClick={() => setAlert(true)}>削除する</Button>
      </Modal>
      <AlertDialog
        open={alert}
        onClose={() => setAlert(false)}
        title="削除の確認"
        actions={<Button onClick={() => setAlert(false)}>はい</Button>}
      >
        削除しますか？
      </AlertDialog>

      <Dropdown trigger="操作">
        <DropdownItem>複製</DropdownItem>
        <DropdownItem>移動</DropdownItem>
        <DropdownItem>共有</DropdownItem>
      </Dropdown>

      <form>
        <FormField label="名前" help="本名で入力してください" error="入力してください" required>
          <Input name="name" />
        </FormField>
        <FormField label="国">
          <Combobox name="country" options={COUNTRIES} defaultValue="jp" />
        </FormField>
        <FormField label="開始日" error="選んでください">
          <DatePicker />
        </FormField>
        <FormField label="規約" error="同意してください">
          <Checkbox label="同意する" />
        </FormField>
      </form>

      <Navbar brand="Lily" toggleLabel="メニュー">
        <a href="#prices">料金</a>
        <button type="button">検索</button>
      </Navbar>
      <Stack gap="8" data-testid="stack">
        <Text className="lily-mt-4">料金表</Text>
      </Stack>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
