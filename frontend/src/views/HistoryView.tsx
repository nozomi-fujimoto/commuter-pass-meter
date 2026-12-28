import { useEffect, useState } from 'react';
import { formatYen } from '../commuterPass';
import type { AttendanceRecord } from '../types';

type MonthlyAttendance = {
  month: string;
  attendanceCount: number;
};

type HistoryState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; records: Omit<AttendanceRecord, 'userId'>[]; monthly: MonthlyAttendance[] };

export function HistoryView({ onRecordDeleted }: { onRecordDeleted: () => void }) {
  const [history, setHistory] = useState<HistoryState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function loadHistory() {
      try {
        const [recordsResponse, monthlyResponse] = await Promise.all([
          fetch('/api/attendance-records', { signal }),
          fetch('/api/attendance-records/monthly-summary', { signal }),
        ]);
        if (!recordsResponse.ok || !monthlyResponse.ok) {
          throw new Error('出社履歴を読み込めませんでした。');
        }
        const [records, monthly] = await Promise.all([
          recordsResponse.json() as Promise<Omit<AttendanceRecord, 'userId'>[]>,
          monthlyResponse.json() as Promise<MonthlyAttendance[]>,
        ]);
        if (!signal.aborted) {
          setHistory({ status: 'ready', records, monthly });
        }
      } catch {
        if (!signal.aborted) {
          setHistory({ status: 'error' });
        }
      }
    }

    void loadHistory();
    return () => controller.abort();
  }, [attempt]);

  function reload() {
    setDeleteError('');
    setHistory({ status: 'loading' });
    setAttempt((current) => current + 1);
  }

  async function deleteRecord(id: number, date: string) {
    if (deletingId !== null || !window.confirm(`${date} の出社記録を削除しますか？`)) {
      return;
    }
    setDeletingId(id);
    setDeleteError('');
    try {
      const response = await fetch(`/api/attendance-records/${id}`, { method: 'DELETE' });
      if (!response.ok) {
        throw new Error('Delete failed');
      }
      reload();
      onRecordDeleted();
    } catch {
      setDeleteError(`${date} の削除を確認できませんでした。履歴を再読み込みしてください。`);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="content" id="history">
      <header className="pageHeader">
        <div>
          <p className="eyebrow">History</p>
          <h1>出社履歴</h1>
        </div>
      </header>
      {history.status === 'loading' && <p role="status">出社履歴を読み込んでいます。</p>}
      {history.status === 'error' && (
        <section className="emptyState">
          <p className="statusMessage error" role="alert">出社履歴を読み込めませんでした。</p>
          <button className="secondaryButton" type="button" onClick={reload}>再読み込み</button>
        </section>
      )}
      {history.status === 'ready' && (
        history.records.length === 0 ? (
          <section className="emptyState"><p>出社記録はまだありません。</p></section>
        ) : (
          <>
            <section className="attendanceState" aria-labelledby="history-monthly">
              <h2 id="history-monthly">月別出社回数</h2>
              <ul className="recentAttendanceList">
                {history.monthly.map(({ month, attendanceCount }) => (
                  <li key={month}><time dateTime={month}>{month}</time><span>{attendanceCount} 回</span></li>
                ))}
              </ul>
            </section>
            <section className="attendanceState" aria-labelledby="history-records">
              <h2 id="history-records">出社日と通常運賃換算額</h2>
              {deleteError && (
                <div role="alert">
                  <p className="statusMessage error">{deleteError}</p>
                  <button className="secondaryButton" type="button" onClick={reload}>再読み込み</button>
                </div>
              )}
              <ul className="recentAttendanceList">
                {history.records.map(({ id, attendanceDate, roundTripFare }) => (
                  <li key={id} className="historyRecord">
                    <time dateTime={attendanceDate}>{attendanceDate}</time>
                    <span>{formatYen(roundTripFare)}</span>
                    <button
                      className="secondaryButton"
                      type="button"
                      aria-label={`${attendanceDate} の出社記録を削除`}
                      disabled={deletingId !== null}
                      onClick={() => void deleteRecord(id, attendanceDate)}
                    >
                      {deletingId === id ? '削除中…' : '削除'}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )
      )}
    </section>
  );
}
