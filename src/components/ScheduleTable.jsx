// Oturum listesini tablonun satırlarına dönüştürür; kendi başına API isteği göndermez.
// onEdit / onMembers / onDelete verilirse ilgili butonlar gösterilir (Genel Bakış'ta verilmez).
import { dateLabel } from '../api.js';
import { lessonTone } from '../utils/lessonColor.js';

export default function ScheduleTable({ sessions, showDate = false, onEdit, onMembers, onDelete, deletingId }) {
  const hasActions = onEdit || onMembers || onDelete;
  return (
    <div className="table-scroll" role="region" aria-label="Ders programı tablosu" tabIndex="0">
      <table>
        <thead>
          <tr>
            {showDate && <th>Tarih</th>}
            <th>Saat</th>
            <th>Ders</th>
            <th>Salon</th>
            <th>Eğitmen</th>
            {hasActions && <th><span className="sr-only">İşlem</span></th>}
          </tr>
        </thead>
        <tbody>
          {sessions.map((session) => (
            <tr key={session.id}>
              {showDate && <td className="nowrap">{dateLabel(session.date)}</td>}
              <td><span className="time-pill">{session.time}</span></td>
              <td><span className={`lesson-chip tone-${lessonTone(session.lesson)}`}>{session.lesson}</span></td>
              <td>{session.room}</td>
              <td>
                <span className="trainer-cell">
                  <span className="initial">{session.trainer.slice(0, 1)}</span>
                  {session.trainer}
                </span>
              </td>
              {hasActions && (
                <td>
                  <div className="row-actions">
                    {onEdit && (
                      <button className="text-button" aria-label={`${session.lesson}, ${session.time} oturumunu düzenle`} onClick={() => onEdit(session)}>
                        Düzenle
                      </button>
                    )}
                    {onMembers && (
                      <button className="text-button" aria-label={`${session.lesson}, ${session.time} katılımcıları`} onClick={() => onMembers(session)}>
                        Katılımcılar
                      </button>
                    )}
                    {onDelete && (
                      <button
                        className="text-button danger-text"
                        aria-label={`${session.lesson}, ${session.time} oturumunu sil`}
                        disabled={deletingId === session.id}
                        onClick={() => onDelete(session)}
                      >
                        {deletingId === session.id ? 'Siliniyor…' : 'Sil'}
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
