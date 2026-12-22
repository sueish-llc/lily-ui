import { useState, type ReactNode } from 'react';
import {
  BloomProgress,
  BloomToggle,
  Button,
  CardFan,
  Rating,
  RollingNumber,
  Switch,
} from '@lily-ui/react';
import { fill, type HomeCopy } from '../../i18n/home';
import type { Locale } from '../../i18n/ui';
import { Lily } from './Lily';

function Tile({
  title,
  text,
  flower,
  children,
}: {
  title: string;
  text: string;
  flower: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="home-tile">
      {flower}
      <div className="home-tile__body">
        <h3>{title}</h3>
        <p>{text}</p>
        <div className="home-tile__control">{children}</div>
      </div>
    </div>
  );
}

const PETALS = 6;

export default function Fan({ copy, locale }: { copy: HomeCopy['fan']; locale: Locale }) {
  const { like, rate, notify, water } = copy;
  const [liked, setLiked] = useState(false);
  const [step, setStep] = useState(2);
  const open = step === PETALS;
  return (
    <CardFan
      className="home-fan"
      label={copy.label}
      previousLabel={copy.previous}
      nextLabel={copy.next}
    >
      <Tile {...like} flower={<Lily color="primary-400" ground="primary-100" />}>
        <BloomToggle pressed={liked} onPressedChange={setLiked}>
          {like.button}
        </BloomToggle>
        <RollingNumber className="home-tile__number" value={liked ? 100 : 99} locale={locale} />
      </Tile>
      <Tile {...rate} flower={<Lily color="neutral-0" ground="warning-300" />}>
        <Rating
          label={rate.label}
          defaultValue={4}
          starLabel={(n, max) => fill(rate.star, { n, max })}
        />
      </Tile>
      <Tile {...notify} flower={<Lily color="neutral-0" ground="info-300" />}>
        <Switch label={notify.mail} defaultChecked />
        <Switch label={notify.push} />
      </Tile>
      <Tile
        {...water}
        flower={
          <div className="home-tile__progress">
            <BloomProgress
              label={water.label}
              value={step}
              max={PETALS}
              size="lg"
              showValue={false}
            />
          </div>
        }
      >
        <Button onClick={() => setStep(open ? 0 : step + 1)}>
          {open ? water.reset : water.button}
        </Button>
      </Tile>
    </CardFan>
  );
}
