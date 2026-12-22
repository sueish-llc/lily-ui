/* eslint-disable jsx-a11y/no-redundant-roles, jsx-a11y/no-interactive-element-to-noninteractive-role --
   Safari drops the table semantics when CSS changes `display`, so the table states its roles. */
// A list with search, filter, row menus, deletion and toasts, inside an app frame.
// Render it inside <ThemeProvider> and <ToastProvider>. The styles are in order-list.css.
import { useEffect, useRef, useState } from 'react';
import {
  AlertDialog,
  AppShell,
  Badge,
  Button,
  Dropdown,
  EmptyState,
  FormField,
  Heading,
  Input,
  Pagination,
  Select,
  SideNav,
  Table,
  Text,
  ThemeToggle,
  useToast,
} from '@lily-ui/react';
import './order-list.css';

type Status = 'open' | 'shipped';
interface Order {
  id: string;
  customer: string;
  amount: number;
  status: Status;
}

const STATUS = {
  open: { label: '未発送', badge: 'warning' },
  shipped: { label: '発送済み', badge: 'success' },
} as const;

const NAMES = ['佐藤 美咲', '鈴木 健太', '高橋 陽子', '田中 翔', '伊藤 さくら'];
const SAMPLE: Order[] = Array.from({ length: 24 }, (_, i) => ({
  id: `A-${1024 - i}`,
  customer: NAMES[i % NAMES.length] ?? '',
  amount: 2400 + ((i * 1730) % 20000),
  status: i % 3 === 0 ? 'open' : 'shipped',
}));
const PAGE_SIZE = 10;
const yen = new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' });

export function OrderList() {
  const [orders, setOrders] = useState(SAMPLE);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<Status | 'all'>('all');
  const [page, setPage] = useState(1);
  // `deleting` stays set while the dialog fades out, so its text doesn't vanish.
  const [deleting, setDeleting] = useState<Order | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [focusRow, setFocusRow] = useState<number | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const { toast } = useToast();

  const found = orders.filter(
    (order) => order.customer.includes(query.trim()) && (status === 'all' || order.status === status),
  );
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = found.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  // An action can remove its own row. Move focus to the row that took its place, or the heading.
  useEffect(() => {
    if (focusRow === null) return;
    const triggers = tableRef.current?.querySelectorAll<HTMLElement>('[aria-haspopup="menu"]') ?? [];
    (triggers[Math.min(focusRow, triggers.length - 1)] ?? headingRef.current)?.focus();
    setFocusRow(null);
  }, [focusRow]);

  const ship = (order: Order, row: number) => {
    setOrders((all) => all.map((o) => (o.id === order.id ? { ...o, status: 'shipped' } : o)));
    setFocusRow(row);
    toast({ status: 'success', message: `注文 ${order.id} を発送済みにしました` });
  };

  const remove = () => {
    if (!deleting) return;
    setConfirming(false);
    setFocusRow(rows.indexOf(deleting));
    setOrders((all) => all.filter((o) => o.id !== deleting.id));
    toast({ status: 'success', message: `注文 ${deleting.id} を削除しました` });
  };

  return (
    // AppShell renders the skip link, <header> and <main>.
    <AppShell
      sidebarLabel="メニュー"
      openLabel="メニューを開く"
      closeLabel="メニューを閉じる"
      skipLabel="本文へ移動"
      header={
        <div className="order-header">
          <strong>ショップ管理</strong>
          <ThemeToggle label="ダークテーマ" />
        </div>
      }
      sidebar={
        <SideNav
          label="メインメニュー"
          items={[
            { label: '注文', href: '#orders', current: true },
            { label: '商品', href: '#products' },
          ]}
        />
      }
    >
      <Heading level={1} ref={headingRef} tabIndex={-1}>
        注文
      </Heading>

      <div className="order-filters">
        <FormField label="お客さま名で検索">
          <Input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
          />
        </FormField>
        <FormField label="状態">
          <Select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as Status | 'all');
              setPage(1);
            }}
          >
            <option value="all">すべて</option>
            <option value="open">未発送</option>
            <option value="shipped">発送済み</option>
          </Select>
        </FormField>
      </div>

      <Text role="status" tone="muted">
        {found.length}件
      </Text>

      {rows.length === 0 ? (
        <EmptyState
          title="該当する注文がありません"
          description="お客さま名や状態の条件を変えて、もう一度お試しください。"
          actions={
            <Button
              variant="outline"
              onClick={() => {
                setQuery('');
                setStatus('all');
                headingRef.current?.focus();
              }}
            >
              絞り込みを解除する
            </Button>
          }
        />
      ) : (
        // No `responsive`: it would clip the row menus. The CSS stacks the cells on narrow screens,
        // and the explicit roles keep the table semantics when `display` changes.
        <Table ref={tableRef} hover role="table" caption="注文の一覧" className="order-table">
          <thead role="rowgroup">
            <tr role="row">
              <th role="columnheader" scope="col">注文番号</th>
              <th role="columnheader" scope="col">お客さま名</th>
              <th role="columnheader" scope="col" className="order-amount">金額</th>
              <th role="columnheader" scope="col">状態</th>
              <th role="columnheader" scope="col">操作</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {rows.map((order, row) => (
              <tr key={order.id} role="row">
                <th role="rowheader" scope="row">{order.id}</th>
                <td role="cell" className="order-customer">{order.customer}</td>
                <td role="cell" className="order-amount">{yen.format(order.amount)}</td>
                <td role="cell" className="order-status">
                  <Badge subtle status={STATUS[order.status].badge}>
                    {STATUS[order.status].label}
                  </Badge>
                </td>
                <td role="cell" className="order-actions">
                  <Dropdown
                    alignEnd
                    trigger="操作"
                    triggerProps={{ 'aria-label': `操作: 注文 ${order.id}` }}
                  >
                    {order.status === 'open' && (
                      <Dropdown.Item onClick={() => ship(order, row)}>発送済みにする</Dropdown.Item>
                    )}
                    <Dropdown.Item
                      onClick={() => {
                        setDeleting(order);
                        setConfirming(true);
                      }}
                    >
                      削除する
                    </Dropdown.Item>
                  </Dropdown>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      {pages > 1 && (
        <Pagination label="ページ" count={pages} page={current} onChange={setPage} />
      )}

      <AlertDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        status="danger"
        title="注文を削除しますか？"
        actions={
          <>
            <Button variant="outline" status="neutral" onClick={() => setConfirming(false)}>
              キャンセル
            </Button>
            <Button status="danger" onClick={remove}>
              削除する
            </Button>
          </>
        }
      >
        {deleting && `${deleting.customer} さまの注文 ${deleting.id} を削除します。この操作は元に戻せません。`}
      </AlertDialog>
    </AppShell>
  );
}
