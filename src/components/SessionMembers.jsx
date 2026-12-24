// Bir oturuma kayıtlı üyeleri listeler, üye ekler ve yanlış üye–oturum kaydını kaldırır.
// Kaydı kaldırmak yalnızca eşleşmeyi siler; üye, oturum ve diğer kayıtlar korunur.
import { useCallback, useState } from 'react';
import { ApiError, dateLabel } from '../api.js';
import { addSessionMember, getSessionMembers, removeSessionMember } from '../services/session.service.js';
import { getMembers } from '../services/member.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, Resource } from './Feedback.jsx';

export default function SessionMembers({ session, onClose }) {
  // Hangi oturumun katılımcıları? session.id, Ders Programı tablosunda tıklanan satırdan gelir.
  const loadAttendees = useCallback((options) => getSessionMembers(session.id, options), [session.id]);
  const attendees = useResource(loadAttendees);
  const allMembers = useResource(getMembers);
  const [memberId, setMemberId] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function run(action, message) {
    setBusy(true);
    setError(null);
    setNotice('');
    try {
      await action();
      setNotice(message);
      attendees.reload();
      return true;
    } catch (failure) {
      setError(failure);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function handleAdd(event) {
    event.preventDefault();
    if (!memberId) {
      setError(new ApiError('Oturuma kaydetmek için bir üye seçin.', 400));
      return;
    }
    const name = allMembers.data?.find((member) => String(member.id) === memberId)?.name ?? 'Üye';
    if (await run(() => addSessionMember(session.id, Number(memberId)), `${name} oturuma kaydedildi.`)) setMemberId('');
  }

  function handleRemove(member) {
    if (!window.confirm(`${member.name} bu oturumdan çıkarılsın mı? Üye ve oturum silinmez.`)) return;
    run(() => removeSessionMember(session.id, member.id), `${member.name} oturumdan çıkarıldı.`);
  }

  const registeredIds = new Set((attendees.data || []).map((member) => member.id));
  const selectable = (allMembers.data || []).filter((member) => !registeredIds.has(member.id));

  return (
    <section className="panel form-panel">
      <h2>{session.lesson} · {dateLabel(session.date)} {session.time} · Katılımcılar</h2>
      <p className="muted">
        {session.room} · {session.trainer}. Yanlış kaydı kaldırmak yalnızca bu eşleşmeyi siler; üye ve oturum korunur.
      </p>
      {notice && <p className="success" role="status">{notice}</p>}
      <ErrorMessage error={error} />
      <Resource resource={attendees} empty="Bu oturuma henüz üye kaydedilmedi.">
        {(data) => (
          <div className="table-scroll" role="region" aria-label="Oturum katılımcıları" tabIndex="0">
            <table>
              <thead>
                <tr><th>Üye</th><th>Üye no</th><th><span className="sr-only">İşlem</span></th></tr>
              </thead>
              <tbody>
                {data.map((member) => (
                  <tr key={member.id}>
                    <td className="lesson-name">{member.name}</td>
                    <td>#{member.id}</td>
                    <td>
                      <button className="text-button danger-text" disabled={busy} onClick={() => handleRemove(member)}>
                        Kaydı kaldır
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Resource>
      <form className="edit-form" onSubmit={handleAdd}>
        <div className="form-grid">
          <label className="field">
            <span>Üye ekle</span>
            <select value={memberId} onChange={(e) => { setMemberId(e.target.value); setError(null); }}>
              <option value="">Üye seçin</option>
              {selectable.map((member) => (
                <option key={member.id} value={member.id}>{member.name} (#{member.id})</option>
              ))}
            </select>
          </label>
        </div>
        <div className="form-actions">
          <button className="button primary" type="submit" disabled={busy}>{busy ? 'Kaydediliyor…' : 'Oturuma kaydet'}</button>
          <button className="button secondary" type="button" onClick={onClose}>Kapat</button>
        </div>
      </form>
    </section>
  );
}
