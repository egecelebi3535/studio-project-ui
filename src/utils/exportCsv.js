// Ek özellik: Aidat raporunu Excel'in açabileceği CSV dosyası olarak indirir.
// Türkçe Excel için ayırıcı ";" ve Türkçe karakterler için dosya başında UTF-8 BOM kullanılır.

const statusText = (row) => (!row.isRecorded ? 'Kaydedilmedi' : row.isPaid ? 'Ödendi' : 'Bekliyor');
const amountText = (value) => Number(value).toFixed(2).replace('.', ',');

function escapeCell(value) {
  const text = String(value ?? '');
  return /[;"\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

// Saf fonksiyon: satırları CSV metnine çevirir (testi kolay olsun diye indirme işinden ayrı).
export function toDuesCsv(report, rows) {
  const lines = [
    ['Studio Management - Aidat Raporu'],
    ['Dönem', report.month],
    ['Hafta', `${report.weekStart} / ${report.weekEnd}`],
    ['Bu hafta tahsilat', amountText(report.weeklyCollected)],
    ['Bu ay tahsilat', amountText(report.monthlyCollected)],
    ['Bu ay bekleyen', amountText(report.monthlyPending)],
    ['Toplam bekleyen', amountText(report.totalPending)],
    [],
    ['Üye no', 'Üye', 'Dönem', 'Tutar (TRY)', 'Durum', 'Ödeme tarihi'],
    ...rows.map((row) => [row.memberId, row.memberName, row.period, amountText(row.amount), statusText(row), row.paidAt ?? '']),
  ];
  return '\uFEFF' + lines.map((line) => line.map(escapeCell).join(';')).join('\r\n');
}

export function downloadDuesCsv(report, rows) {
  const blob = new Blob([toDuesCsv(report, rows)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `aidat-raporu-${report.month}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
