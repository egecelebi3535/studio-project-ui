// Haftalık ve aylık tahsilatı bekleyen aidatlardan ayrı gösterir, aylık aidat durumunu listeler
// ve listeyi Excel'e aktarır. Toplamları API hesaplar; bu sayfa yalnızca gösterir.
import { useCallback, useState } from 'react';
import { dateLabel, money, studioDate } from '../api.js';
import { getCollectionReport, getDuesStatus } from '../services/report.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import Icon from '../components/Icon.jsx';
import { downloadDuesCsv } from '../utils/exportCsv.js';

function SummaryCard({ label, amount, caption, tone }) {
  return (
    <div className={`stat-card ${tone}`}>
      <div>
        <span className="stat-label">{label}</span>
        <strong className="stat-value" style={{ fontSize: '1.8rem' }}>{money(amount)}</strong>
        <span className="stat-caption">{caption}</span>
      </div>
    </div>
  );
}

const filters = {
  all: { label: 'Tümü', test: () => true },
  paid: { label: 'Ödendi', test: (row) => row.isRecorded && row.isPaid },
  pending: { label: 'Bekliyor', test: (row) => row.isRecorded && !row.isPaid },
  unrecorded: { label: 'Kaydedilmedi', test: (row) => !row.isRecorded },
};

export default function ReportsPage() {
  const [date, setDate] = useState(studioDate());
  const [filter, setFilter] = useState('all');
  const period = date.slice(0, 7);

  // Tarih değişince rapor, ay değişince aidat listesi API'den yeniden istenir.
  const loadReport = useCallback((options) => getCollectionReport(date, options), [date]);
  const loadDues = useCallback((options) => getDuesStatus(period, options), [period]);
  const report = useResource(loadReport);
  const dues = useResource(loadDues);

  return (
    <>
      <PageHeading title="Raporlar" description="Tahsil edilen ödemeler ve bekleyen aidatlar ayrı ayrı gösterilir.">
        <button className="button secondary" onClick={() => { report.reload(); dues.reload(); }}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <button
          className="button primary"
          disabled={!report.data || !dues.data}
          onClick={() => downloadDuesCsv(report.data, dues.data.filter(filters[filter].test))}
        >
          <Icon name="chart" size={17} />
          Excel'e aktar
        </button>
      </PageHeading>

      <section className="panel filter-panel">
        <label className="field">
          <span>Rapor tarihi</span>
          <input type="date" value={date} min="0001-01-02" max="9999-12-31" required onChange={(e) => e.target.value && setDate(e.target.value)} />
        </label>
        <p className="muted" style={{ flex: 1, minWidth: 220 }}>
          Tahsilat yalnızca <strong>ödendi</strong> işaretlenmiş aidatları, ödeme tarihine göre toplar. Bekleyen aidatlar tahsilata eklenmez.
        </p>
      </section>

      <Resource resource={report}>
        {(data) => (
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
            <SummaryCard tone="green" label="Bu hafta tahsilat" amount={data.weeklyCollected}
              caption={`${dateLabel(data.weekStart)} – ${dateLabel(data.weekEnd)} · ${data.weeklyPaidCount} ödeme`} />
            <SummaryCard tone="blue" label="Bu ay tahsilat" amount={data.monthlyCollected}
              caption={`${data.month} · ${data.monthlyPaidCount} ödeme`} />
            <SummaryCard tone="purple" label="Bu ay bekleyen" amount={data.monthlyPending}
              caption={`${data.month} · ${data.monthlyPendingCount} aidat ödenmedi`} />
            <SummaryCard tone="purple" label="Toplam bekleyen" amount={data.totalPending}
              caption={`Tüm dönemler · ${data.totalPendingCount} aidat`} />
          </div>
        )}
      </Resource>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>{period} aidat durumu</h2>
            <p className="muted">Her üyenin bu ayki aidatı. Ayrıntı için "Aidatı yönet"e tıklayın.</p>
          </div>
          <label className="field search-field">
            <span>Durum</span>
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              {Object.entries(filters).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}
            </select>
          </label>
        </div>
        <Resource resource={dues} empty="Bu dönem için üye bulunmuyor.">
          {(data) => {
            const rows = data.filter(filters[filter].test);
            return rows.length ? (
              <div className="table-scroll" role="region" aria-label="Aylık aidat durumu" tabIndex="0">
                <table>
                  <thead>
                    <tr><th>Üye</th><th>Tutar</th><th>Durum</th><th>Ödeme tarihi</th><th><span className="sr-only">İşlem</span></th></tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.memberId}>
                        <td className="lesson-name">{row.memberName} <small>#{row.memberId}</small></td>
                        <td>{money(row.amount)}</td>
                        <td>
                          <span className={`badge ${!row.isRecorded ? 'unrecorded' : row.isPaid ? 'paid' : 'unpaid'}`}>
                            {!row.isRecorded ? 'Kaydedilmedi' : row.isPaid ? 'Ödendi' : 'Bekliyor'}
                          </span>
                        </td>
                        <td>{row.paidAt ? dateLabel(row.paidAt) : '—'}</td>
                        <td><a className="text-button" href={`#dues/${row.memberId}`}>Aidatı yönet</a></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="feedback empty" role="status">Bu filtreye uyan üye yok.</div>
            );
          }}
        </Resource>
      </section>
    </>
  );
}
