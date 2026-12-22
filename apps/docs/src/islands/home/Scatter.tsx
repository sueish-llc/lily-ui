import { useState } from 'react';
import { BloomSlider, Button, scatterPetals } from '@lily-ui/react';
import { fill, type HomeCopy } from '../../i18n/home';

export default function Scatter({ copy }: { copy: HomeCopy['scatter'] }) {
  const [count, setCount] = useState(40);
  const [done, setDone] = useState('');
  return (
    <div className="home-scatter">
      <BloomSlider
        aria-label={copy.slider}
        aria-valuetext={`${count} ${copy.unit}`}
        min={10}
        max={80}
        step={5}
        value={count}
        onChange={(event) => setCount(Number(event.currentTarget.value))}
      />
      <Button
        size="lg"
        onClick={(event) => {
          scatterPetals(event.currentTarget, { count });
          const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          setDone(reduced ? copy.reduced : fill(copy.done, { count }));
        }}
      >
        {copy.button}
      </Button>
      {/* Keyboard users need focus to scroll it. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <pre className="home-code" tabIndex={0} role="group" aria-label={copy.button}>
        <code>{`scatterPetals(button, { count: ${count} });`}</code>
      </pre>
      <p className="home-scatter__status" role="status">
        {done}
      </p>
    </div>
  );
}
