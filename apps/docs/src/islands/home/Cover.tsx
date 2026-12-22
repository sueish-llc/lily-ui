import { PetalCover } from '@lily-ui/react';
import type { HomeCopy } from '../../i18n/home';

export default function Cover({ copy }: { copy: HomeCopy['why'] }) {
  const code = `<PetalCover>
  <h2>…</h2>
</PetalCover>`;
  return (
    <div className="home-cover">
      <p>{copy.cover}</p>
      <PetalCover revealLabel={copy.reveal} coverLabel={copy.hide}>
        <p className="home-cover__label">{copy.coverHint}</p>
        <pre className="home-cover__code">
          <code>{code}</code>
        </pre>
      </PetalCover>
    </div>
  );
}
