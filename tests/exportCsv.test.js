// Excel'e aktarımın CSV metnini doğru ürettiğini kontrol eder.
import test from 'node:test';
import assert from 'node:assert/strict';
import { toDuesCsv } from '../src/utils/exportCsv.js';

const report = { month: '2026-12', weekStart: '2026-12-21', weekEnd: '2026-12-27', weeklyCollected: 1000, monthlyCollected: 1000, monthlyPending: 1000, totalPending: 1000 };

test('ödenmiş ve bekleyen aidat ayrı yazılır; tahsilat yalnızca ödenmişi içerir', () => {
  const csv = toDuesCsv(report, [
    { memberId: 1, memberName: 'Ayşe', period: '2026-12', amount: 1000, isPaid: true, isRecorded: true, paidAt: '2026-12-21' },
    { memberId: 2, memberName: 'Ali; Veli', period: '2026-12', amount: 1000, isPaid: false, isRecorded: true, paidAt: null },
  ]);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.match(csv, /Bu ay tahsilat;1000,00/);
  assert.match(csv, /1;Ayşe;2026-12;1000,00;Ödendi;2026-12-21/);
  assert.match(csv, /2;"Ali; Veli";2026-12;1000,00;Bekliyor;/);
});
