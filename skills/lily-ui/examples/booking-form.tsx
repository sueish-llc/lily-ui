// A form with checks, a confirmation and a result.
// The app entry imports 'temporal-polyfill/global' first, then '@lily-ui/css/styles'.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertDialog,
  Button,
  Card,
  Container,
  DatePicker,
  Descriptions,
  DescriptionsItem,
  ErrorSummary,
  Fieldset,
  FormField,
  Heading,
  Input,
  Radio,
  Result,
  scatterPetals,
  Select,
  Stack,
  Text,
  addDays,
  formatDate,
  today,
} from '@lily-ui/react';
import './booking-form.css';

const TIMES = ['10:00', '10:30', '11:00', '11:30'];
const MENUS = ['定期検診', 'クリーニング', 'その他'];

type Errors = Partial<Record<'name' | 'date' | 'time' | 'menu', string>>;

export function BookingForm() {
  const [name, setName] = useState('');
  const [date, setDate] = useState<Temporal.PlainDate | null>(null);
  const [time, setTime] = useState('');
  const [menu, setMenu] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [failures, setFailures] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // ErrorSummary takes focus only when it appears, so move it there after every failed submit.
  useEffect(() => {
    if (failures > 0) summaryRef.current?.focus();
  }, [failures]);

  // The form is gone, so focus has to go to what replaced it.
  useEffect(() => {
    if (!done || !resultRef.current) return;
    resultRef.current.focus();
    scatterPetals(resultRef.current);
  }, [done]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found: Errors = {};
    if (!name.trim()) found.name = 'お名前を入力してください';
    if (!date) found.date = '希望日は、明日以降の日付を入力してください';
    if (!time) found.time = '希望時間を選んでください';
    if (!menu) found.menu = '診療内容を選んでください';
    setErrors(found);
    if (Object.keys(found).length > 0) setFailures((count) => count + 1);
    else setConfirming(true);
  };

  if (done) {
    return (
      <Container as="main" className="booking">
        <Result
          ref={resultRef}
          tabIndex={-1}
          status="success"
          headingLevel={1}
          title="予約を受け付けました"
          description="ご予約の日時にお越しください。"
        />
      </Container>
    );
  }

  return (
    <Container as="main" className="booking">
      <Heading level={1}>診療の予約</Heading>
      <Text tone="muted">「*」や「必須」の付いた項目は、必ず入力してください。</Text>

      <ErrorSummary
        ref={summaryRef}
        title="入力内容を確認してください"
        errors={Object.entries(errors).map(([field, message]) => ({
          targetId: `booking-${field}`,
          message,
        }))}
      />

      <Card>
        <Card.Body>
          <Stack as="form" gap="4" noValidate onSubmit={submit}>
            <FormField label="お名前" controlId="booking-name" error={errors.name} required>
              <Input
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </FormField>

            <FormField
              label="希望日"
              controlId="booking-date"
              help="例: 2027-04-01"
              error={errors.date}
              required
            >
              <DatePicker
                locale="ja-JP"
                toggleLabel="カレンダーを開く"
                min={addDays(today(), 1)}
                value={date}
                onChange={setDate}
              />
            </FormField>

            <FormField label="希望時間" controlId="booking-time" error={errors.time} required>
              <Select value={time} onChange={(event) => setTime(event.target.value)}>
                <option value="">選んでください</option>
                {TIMES.map((slot) => (
                  <option key={slot}>{slot}</option>
                ))}
              </Select>
            </FormField>

            {/* Several controls: Fieldset, not FormField. It has no `error`, so connect the text. */}
            <Fieldset
              legend="診療内容（必須）"
              aria-describedby={errors.menu ? 'booking-menu-error' : undefined}
            >
              {MENUS.map((item, index) => (
                <Radio
                  key={item}
                  id={index === 0 ? 'booking-menu' : undefined}
                  name="menu"
                  label={item}
                  aria-invalid={errors.menu ? true : undefined}
                  checked={menu === item}
                  onChange={() => setMenu(item)}
                />
              ))}
              {errors.menu && (
                <div id="booking-menu-error" className="lily-error">
                  {errors.menu}
                </div>
              )}
            </Fieldset>

            <Button type="submit" size="lg" block>
              予約内容を確認する
            </Button>
          </Stack>
        </Card.Body>
      </Card>

      {/* Cancel comes first, because the dialog focuses its first control. */}
      <AlertDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title="この内容で予約しますか？"
        actions={
          <>
            <Button variant="outline" onClick={() => setConfirming(false)}>
              戻る
            </Button>
            <Button
              onClick={() => {
                setConfirming(false);
                setDone(true);
              }}
            >
              予約を確定する
            </Button>
          </>
        }
      >
        <Descriptions>
          <DescriptionsItem term="お名前">{name}</DescriptionsItem>
          <DescriptionsItem term="日時">
            {date && formatDate(date, 'ja-JP', { dateStyle: 'long' })} {time}
          </DescriptionsItem>
          <DescriptionsItem term="診療内容">{menu}</DescriptionsItem>
        </Descriptions>
      </AlertDialog>
    </Container>
  );
}
