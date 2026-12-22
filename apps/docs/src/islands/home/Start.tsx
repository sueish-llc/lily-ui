import { useRef, useState } from 'react';
import { CopyButton, SegmentedControl, scatterPetals } from '@lily-ui/react';
import type { HomeCopy } from '../../i18n/home';
import type { Locale } from '../../i18n/ui';
import { agentPrompt, installCommand, RUNTIMES, usageCode, type Runtime } from '../../lib/start';

function Snippet({
  title,
  text,
  code,
  copyLabel,
  copiedLabel,
  wrap,
}: {
  title: string;
  text: string;
  code: string;
  copyLabel: string;
  copiedLabel: string;
  wrap?: boolean;
}) {
  const button = useRef<HTMLButtonElement>(null);
  return (
    <div className="home-start__way">
      <h3>{title}</h3>
      <p>{text}</p>
      <pre
        // A new element for each framework, as in Scatter.
        key={code}
        className={wrap ? 'home-code home-code--wrap' : 'home-code'}
        // Keyboard users need focus to scroll it.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        role="group"
        aria-label={title}
      >
        <code>{code}</code>
      </pre>
      <CopyButton
        ref={button}
        value={code}
        label={copyLabel}
        copiedLabel={copiedLabel}
        onCopy={() => button.current && scatterPetals(button.current)}
      />
    </div>
  );
}

export default function Start({ copy, locale }: { copy: HomeCopy['start']; locale: Locale }) {
  const [runtime, setRuntime] = useState<Runtime>('react');
  return (
    <div className="home-start">
      <SegmentedControl
        aria-label={copy.framework}
        options={RUNTIMES}
        value={runtime}
        onChange={(value) => setRuntime(value as Runtime)}
      />
      <div className="home-start__ways">
        <Snippet
          title={copy.agent}
          text={copy.agentText}
          code={agentPrompt(runtime, locale)}
          copyLabel={copy.copyPrompt}
          copiedLabel={copy.copied}
          wrap
        />
        <Snippet
          title={copy.self}
          text={copy.selfText}
          code={`${installCommand(runtime)}\n\n${usageCode(runtime, locale)}`}
          copyLabel={copy.copyCode}
          copiedLabel={copy.copied}
        />
      </div>
    </div>
  );
}
