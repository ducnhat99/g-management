import { isWakingUp } from '@/lib/query-retry';

/** "Đang tải…", or an explanation of the wait once the API turns out to be asleep. */
export function LoadingMessage({ query }: { query: Parameters<typeof isWakingUp>[0] }) {
  return (
    <p role="status" className="text-stone-600">
      {isWakingUp(query)
        ? 'Máy chủ đang khởi động, có thể mất khoảng 1 phút. Trang sẽ tự tải lại dữ liệu…'
        : 'Đang tải…'}
    </p>
  );
}
