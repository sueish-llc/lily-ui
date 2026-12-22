import { Button, FormField, Input, Switch } from '@lily-ui/react';
import type { HomeCopy } from '../../i18n/home';

export default function ReactForm({ copy }: { copy: HomeCopy['form'] }) {
  return (
    <>
      <FormField label={copy.email}>
        <Input type="email" autoComplete="off" />
      </FormField>
      <Switch label={copy.news} defaultChecked />
      <Button>{copy.save}</Button>
    </>
  );
}
