import { FlowerField } from '@lily-ui/react';
import type { HomeCopy } from '../../i18n/home';

export default function Field({ copy }: { copy: HomeCopy['field'] }) {
  return (
    <FlowerField
      className="home-field"
      stopBreezeLabel={copy.stopBreeze}
      startBreezeLabel={copy.startBreeze}
      openLabel={copy.open}
      closeLabel={copy.close}
    />
  );
}
