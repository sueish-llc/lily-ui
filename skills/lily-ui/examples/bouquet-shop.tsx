// A shop page where the motion follows what the person does: touch the flowers, turn the cards,
// change the number, send the order.
import { useEffect, useRef, useState } from 'react';
import {
  Button,
  Card,
  CardFan,
  Container,
  FlowerField,
  FormField,
  Heading,
  NumberInput,
  Result,
  RollingNumber,
  scatterPetals,
  Text,
} from '@lily-ui/react';
import './bouquet-shop.css';

const YEN = { style: 'currency', currency: 'JPY' } as const;

const BOUQUETS = [
  { id: 'sasa', name: 'ササユリの花束', text: '淡い桃色の花を3本束ねます。', price: 3200 },
  { id: 'hime', name: 'ヒメユリの花束', text: '小ぶりで、明るいオレンジ色の花です。', price: 4500 },
  { id: 'kanoko', name: 'カノコユリの花束', text: '反り返った赤い花びらが目を引きます。', price: 3800 },
];

const PETAL = 'M50 50C40 38 34 24 50 3C66 24 60 38 50 50Z';

function Lily({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 100 60" aria-hidden="true" className={`shop__lily shop__lily--${id}`}>
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <path key={angle} d={PETAL} transform={`translate(20 0) scale(0.6) rotate(${angle} 50 50)`} />
      ))}
    </svg>
  );
}

export function BouquetShop() {
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(1);
  const [done, setDone] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const bouquet = BOUQUETS[index]!;

  // The order form is gone, so focus has to go to what replaced it. The petals start there too.
  useEffect(() => {
    if (!done || !resultRef.current) return;
    resultRef.current.focus();
    scatterPetals(resultRef.current);
  }, [done]);

  return (
    <main>
      <FlowerField
        stopBreezeLabel="風を止める"
        startBreezeLabel="風を吹かせる"
        openLabel="花を咲かせる"
        closeLabel="つぼみに戻す"
      >
        <Heading level={1}>百合の花束を贈る</Heading>
        <Text>朝に摘んだ百合を、その日のうちに発送します。</Text>
      </FlowerField>

      <Container className="shop">
        {done ? (
          <Result
            ref={resultRef}
            tabIndex={-1}
            status="success"
            title="ご注文を受け付けました"
            description={`${bouquet.name}を${count}束お届けします。`}
          />
        ) : (
          <>
            <Heading level={2}>花束を選ぶ</Heading>
            <div className="shop__order">
              {/* The front card is the choice, so nothing has to be pressed twice. */}
              <CardFan
                label="花束の種類"
                previousLabel="前の花束"
                nextLabel="次の花束"
                index={index}
                onIndexChange={setIndex}
              >
                {BOUQUETS.map(({ id, name, text }) => (
                  <div key={id}>
                    <Lily id={id} />
                    <Card.Body>
                      <Heading level={3}>{name}</Heading>
                      <Text>{text}</Text>
                    </Card.Body>
                  </div>
                ))}
              </CardFan>

              <div className="shop__summary">
                <Text>
                  選択中の花束: <strong>{bouquet.name}</strong>
                </Text>
                <FormField label="数量(1〜9束)">
                  <NumberInput
                    className="shop__count"
                    min={1}
                    max={9}
                    value={count}
                    onChange={(next) => setCount(next ?? 1)}
                    incrementLabel="1束増やす"
                    decrementLabel="1束減らす"
                  />
                </FormField>
                <p className="shop__total" aria-live="polite">
                  合計(税込) <RollingNumber value={bouquet.price * count} locale="ja-JP" format={YEN} />
                </p>
                <Button size="lg" onClick={() => setDone(true)}>
                  この花束を注文する
                </Button>
              </div>
            </div>
          </>
        )}
      </Container>
    </main>
  );
}
