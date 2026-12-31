// Üye listesini, aramayı ve üye ekleme veya düzenleme ekranını yönetir.
import { useCallback, useState } from 'react';
import { createMember, deleteMember, getMemberById, getMembers, updateMember } from '../services/member.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm, { nameField } from '../components/EditForm.jsx';
import Icon from '../components/Icon.jsx';

function MemberEditor({ id, onSaved, onCancel }) {
  const loadMember = useCallback((options) => getMemberById(id, options), [id]);
  const member = useResource(id ? loadMember : null);
  const form = (data) => (
    <EditForm
      initial={{ name: data.name }}
      fields={[nameField]}
      label={id ? 'Üyeyi güncelle' : 'Üyeyi ekle'}
      onCancel={onCancel}
      onSave={async (values) => {
        // Üye numarası varsa mevcut kaydı güncelleriz, yoksa yeni üye ekleriz.
        const saved = await (id ? updateMember(id, values.name) : createMember(values.name));
        onSaved(saved);
      }}
    />
  );
  return (
    <section className="panel form-panel">
      <h2>{id ? 'Üye bilgilerini düzenle' : 'Yeni üye'}</h2>
      {id ? <Resource resource={member}>{form}</Resource> : form({ name: '' })}
    </section>
  );
}
export default function MembersPage({ startCreating = false }) {
  // Sayfa listeyi getMembers ile ister; yükleme ve hata durumlarını useResource izler.
  const members = useResource(getMembers);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(startCreating ? {} : null);
  const [notice, setNotice] = useState('');
  // Silme isteği başarısız olursa hatayı burada tutarız; deletingId o an silinen üyenin butonunu kilitler.
  const [deleteError, setDeleteError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Sil butonuna basılınca çalışır: onay ister, API'ye DELETE gönderir, listeyi yeniler.
  async function handleDelete(member) {
    if (!window.confirm(`${member.name} (#${member.id}) silinsin mi? Bu üyenin ders kayıtları ve aidatları da silinecek.`)) return;
    setDeletingId(member.id);
    setDeleteError(null);
    setNotice('');
    try {
      // Silme, üyenin adıyla değil id'siyle yapılır; aynı adlı diğer üyeler etkilenmez.
      const deleted = await deleteMember(member.id);
      if (editing?.id === member.id) setEditing(null);
      setNotice(`${deleted.name} silindi.`);
      // Silme başarılı olunca listeyi API'den yeniden alırız.
      members.reload();
    } catch (error) {
      // API'nin hata mesajı (ör. 404 Üye bulunamadı) kullanıcıya gösterilir.
      setDeleteError(error);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <PageHeading
        title="Üyeler"
        description="Üye bilgilerini görüntüleyin, yeni üyelerinizi kaydedin."
      >
        <button className="button secondary" onClick={members.reload}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <button
          className="button primary"
          onClick={() => {
            setEditing({});
            setNotice('');
          }}
        >
          <Icon name="plus" size={18} />
          Yeni üye
        </button>
      </PageHeading>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      <ErrorMessage error={deleteError} />
      {editing && (
        <MemberEditor
          key={editing.id || 'new'}
          id={editing.id}
          onCancel={() => setEditing(null)}
          onSaved={(member) => {
            setEditing(null);
            setQuery('');
            setNotice(`${member.name} kaydedildi.`);
            // Kayıt başarılı olunca listeyi API'den yeniden alırız.
            members.reload();
          }}
        />
      )}
      <section className="panel">
        <div className="panel-heading">
          <h2>Üye listesi</h2>
          <label className="field search-field">
            <span>Üye ara</span>
            <input
              type="search"
              placeholder="Ad veya üye no…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
        <Resource
          resource={members}
          empty="Henüz üye bulunmuyor. Yeni üye butonuyla ilk kaydı oluşturabilirsiniz."
        >
          {(data) => {
            const term = query.trim().replace(/^#/, '').toLocaleLowerCase('tr-TR');
            const filtered = data.filter(
              (member) =>
                member.name.toLocaleLowerCase('tr-TR').includes(term) || String(member.id) === term,
            );
            return filtered.length ? (
              <div className="table-scroll" role="region" aria-label="Üye listesi" tabIndex="0">
                <table>
                  <thead>
                    <tr>
                      <th>Üye</th>
                      <th>Üye no</th>
                      <th>İşlemler</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((member) => (
                      <tr key={member.id}>
                        <td className="lesson-name">{member.name}</td>
                        <td>#{member.id}</td>
                        <td>
                          <div className="row-actions">
                            <button
                              className="text-button"
                              onClick={() => {
                                setEditing(member);
                                setNotice('');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              aria-label={`${member.name} bilgilerini düzenle`}
                            >
                              Düzenle
                            </button>
                            <a className="text-button" href={`#registrations/${member.id}`}>
                              Ders kayıtları
                            </a>
                            <a className="text-button" href={`#dues/${member.id}`}>
                              Aidatlar
                            </a>
                            <button
                              className="text-button danger-text"
                              onClick={() => handleDelete(member)}
                              disabled={deletingId === member.id}
                              aria-label={`${member.name} üyesini sil`}
                            >
                              {deletingId === member.id ? 'Siliniyor…' : 'Sil'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="feedback empty" role="status">
                Aramanızla eşleşen üye bulunamadı.
              </div>
            );
          }}
        </Resource>
      </section>
    </>
  );
}
