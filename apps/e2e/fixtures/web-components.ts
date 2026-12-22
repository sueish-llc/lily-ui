import 'temporal-polyfill/global';
import '@lily-ui/css/styles';
import '@lily-ui/web-components/define';
import { COUNTRIES } from './options';

document.getElementById('root')!.innerHTML = `
  <lily-button id="edit">編集する</lily-button>
  <lily-modal title="編集">
    <lily-input aria-label="題名"></lily-input>
    <lily-date-picker aria-label="期限"></lily-date-picker>
    <lily-button id="delete">削除する</lily-button>
  </lily-modal>
  <lily-alert-dialog title="削除の確認">
    <p>削除しますか？</p>
    <lily-button id="yes">はい</lily-button>
  </lily-alert-dialog>

  <lily-dropdown trigger="操作">
    <lily-dropdown-item>複製</lily-dropdown-item>
    <lily-dropdown-item>移動</lily-dropdown-item>
    <lily-dropdown-item>共有</lily-dropdown-item>
  </lily-dropdown>

  <form>
    <lily-form-field label="名前" help="本名で入力してください" error="入力してください" required>
      <lily-input name="name"></lily-input>
    </lily-form-field>
    <lily-form-field label="国">
      <lily-combobox name="country" value="jp" options='${JSON.stringify(COUNTRIES)}'></lily-combobox>
    </lily-form-field>
    <lily-form-field label="開始日" error="選んでください">
      <lily-date-picker></lily-date-picker>
    </lily-form-field>
    <lily-form-field label="規約" error="同意してください">
      <lily-checkbox label="同意する"></lily-checkbox>
    </lily-form-field>
  </form>

  <lily-navbar brand="Lily" toggle-label="メニュー">
    <a href="#prices">料金</a>
    <button type="button">検索</button>
  </lily-navbar>
  <div data-testid="stack" class="lily-vstack lily-gap-8">
    <p class="lily-text lily-mt-4">料金表</p>
  </div>
`;

const modal = document.querySelector('lily-modal')!;
const alert = document.querySelector('lily-alert-dialog')!;
for (const dialog of [modal, alert]) {
  dialog.addEventListener('close', () => dialog.removeAttribute('open'));
}
document.addEventListener('click', ({ target }) => {
  const id = (target as Element).closest('lily-button')?.id;
  if (id === 'edit') modal.setAttribute('open', '');
  if (id === 'delete') alert.setAttribute('open', '');
  if (id === 'yes') alert.removeAttribute('open');
});
