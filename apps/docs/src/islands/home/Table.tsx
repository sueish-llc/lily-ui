import { useState } from 'react';
import { CardTable } from '@lily-ui/react';
import { fill, type HomeCopy } from '../../i18n/home';
import { Lily } from './Lily';

export default function Table({ copy, base }: { copy: HomeCopy['table']; base: string }) {
  const [picked, setPicked] = useState<number | null>(null);
  const card = picked === null ? null : copy.cards[picked]!;
  return (
    <div className="home-table">
      <CardTable
        label={copy.label}
        shuffleLabel={copy.shuffle}
        tidyLabel={copy.tidy}
        onShuffle={setPicked}
      >
        {copy.cards.map(({ id, name, text, petals, color, ground }) => (
          <div key={id} className="home-tile home-tile--small">
            <Lily petals={petals} color={color} ground={ground} />
            <div className="home-tile__body">
              <h3>{name}</h3>
              <p>{text}</p>
            </div>
          </div>
        ))}
      </CardTable>
      <div className="home-table__result">
        <p role="status">{card ? fill(copy.picked, { name: card.name }) : copy.idle}</p>
        {card && <a href={`${base}${card.id}/`}>{fill(copy.open, { name: card.name })}</a>}
      </div>
    </div>
  );
}
