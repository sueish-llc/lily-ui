import 'temporal-polyfill/global';
import { useEffect, useState } from 'react';
import { Button, Calendar, Card, Switch } from '@lily-ui/react';
import type { HomeCopy } from '../../i18n/home';
import type { Locale } from '../../i18n/ui';

export default function Booking({ copy, locale }: { copy: HomeCopy['booking']; locale: Locale }) {
  // Today depends on the visitor, so the calendar is not in the built HTML.
  const [today, setToday] = useState<Temporal.PlainDate>();
  useEffect(() => setToday(Temporal.Now.plainDateISO()), []);
  return (
    <Card className="home-booking">
      <Card.Body>
        <h2>{copy.title}</h2>
        {today && (
          <Calendar
            aria-label={copy.title}
            defaultValue={today.add({ days: 1 })}
            min={today}
            locale={locale}
          />
        )}
        <Switch label={copy.remind} defaultChecked />
        <Button block>{copy.submit}</Button>
      </Card.Body>
    </Card>
  );
}
