import { FlowerField } from '@lily-ui/react';
import type { HomeCopy } from '../../i18n/home';

interface Props {
  copy: HomeCopy['hero'];
  componentsHref: string;
}

export default function Hero({ copy, componentsHref }: Props) {
  return (
    <FlowerField
      className="home-hero"
      stopBreezeLabel={copy.stopBreeze}
      startBreezeLabel={copy.startBreeze}
      openLabel={copy.open}
      closeLabel={copy.close}
    >
      <h1 className="home-display home-phrases home-hero__title">
        <span>{copy.title[0]}</span> <span>{copy.title[1]}</span>
      </h1>
      <p className="home-hero__lede">{copy.lede}</p>
      <p className="home-links">
        <a className="btn btn--primary" href="#start">
          {copy.start}
        </a>
        <a className="btn btn--ghost" href={componentsHref}>
          {copy.components}
        </a>
      </p>
    </FlowerField>
  );
}
