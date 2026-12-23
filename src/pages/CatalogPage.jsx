// Salon, eğitmen ve ders türlerini ortak bir liste yapısıyla gösterir; ekleme, düzenleme ve silme işlemlerini yönetir.
import { useCallback, useState } from 'react';
import { money } from '../api.js';
import {
  createLessonType, createRoom, deleteLessonType, deleteRoom,
  getLessonTypes, getRooms, updateLessonType, updateRoom,
} from '../services/catalog.service.js';
import {
  createTrainer, deleteTrainer, getTrainerFee, getTrainers, updateTrainer, updateTrainerFee,
} from '../services/trainer.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm, { amountField } from '../components/EditForm.jsx';
import Icon from '../components/Icon.jsx';

// Sayfa türüne göre başlık, liste ve ekleme/güncelleme/silme servisleri seçilir.
const catalogs = {
  rooms: {
    title: 'Salonlar',
    singular: 'Salon',
    nameLabel: 'Salon adı',
    load: getRooms,
    create: (values) => createRoom(values.name),
    update: (id, values) => updateRoom(id, values.name),
    remove: deleteRoom,
    description: 'Stüdyonuzdaki ders alanları.',
    icon: 'rooms',
  },
  trainers: {
    title: 'Eğitmenler',
    singular: 'Eğitmen',
    nameLabel: 'Eğitmen adı',
    load: getTrainers,
    create: (values) => createTrainer(values.name, values.hourlyFee),
    update: (id, values) => updateTrainer(id, values.name),
    remove: deleteTrainer,
    description: 'Eğitmen kadrosu ve saatlik ücret bilgileri.',
    icon: 'trainers',
  },
  lessons: {
    title: 'Ders Türleri',
    singular: 'Ders türü',
    nameLabel: 'Ders türü adı',
    load: getLessonTypes,
    create: (values) => createLessonType(values.name),
    update: (id, values) => updateLessonType(id, values.name),
    remove: deleteLessonType,
    description: 'Program ve üye kayıtlarında kullanılan dersler.',
    icon: 'lessons',
  },
};

// Eğitmen ve ders türü adı yalnızca rakamdan oluşamaz; salon adı "101" gibi olabilir.
const nameFieldFor = (label, requireLetter) => ({ name: 'name', label, required: true, minLength: 2, maxLength: 100, autoComplete: 'off', requireLetter });

// Yeni kayıt (item.id yok) veya mevcut kaydın adını düzenleme formu.
function CatalogEditor({ kind, config, item, onSaved, onCancel }) {
  const isNew = !item.id;
  const fields = [nameFieldFor(config.nameLabel, kind !== 'rooms')];
  const initial = { name: item.name || '' };
  // Yeni eğitmen eklerken saatlik ücret de istenir; mevcut eğitmenin ücreti ayrı panelden yönetilir.
  if (isNew && kind === 'trainers') {
    fields.push(amountField('hourlyFee', 'Saatlik ücret (₺)'));
    initial.hourlyFee = '';
  }
  return (
    <section className="panel form-panel">
      <h2>{isNew ? `Yeni ${config.singular.toLocaleLowerCase('tr-TR')}` : `${item.name} · Düzenle`}</h2>
      <EditForm
        initial={initial}
        fields={fields}
        label={isNew ? `${config.singular} ekle` : 'Değişiklikleri kaydet'}
        onCancel={onCancel}
        onSave={async (values) => {
          const saved = await (isNew ? config.create(values) : config.update(item.id, values));
          onSaved(saved, isNew);
        }}
      />
    </section>
  );
}

function TrainerFee({ trainer }) {
  const loadFee = useCallback((options) => getTrainerFee(trainer.id, options), [trainer.id]);
  const fee = useResource(loadFee);
  const [notice, setNotice] = useState('');
  return (
    <section className="panel form-panel">
      <h2>{trainer.name} · Eğitmen ücreti</h2>
      <p className="muted">Saatlik çalışma ücreti. Üye aidatından bağımsızdır.</p>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      <Resource resource={fee}>
        {(data) => (
          <>
            <p className="amount-display">
              {money(data.hourlyFee)} <small>/ saat</small>
            </p>
            <EditForm
              initial={{ hourlyFee: data.hourlyFee }}
              fields={[amountField('hourlyFee', 'Saatlik ücret (₺)')]}
              onSave={async (values) => {
                await updateTrainerFee(trainer.id, values.hourlyFee);
                setNotice('Eğitmenin saatlik ücreti güncellendi.');
                fee.reload();
              }}
            />
          </>
        )}
      </Resource>
    </section>
  );
}

export default function CatalogPage({ kind }) {
  const config = catalogs[kind];
  const items = useResource(config.load);
  const [selected, setSelected] = useState(null);
  // editing: null = form kapalı, {} = yeni kayıt, { id, name } = düzenlenen kayıt
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  function openEditor(item) {
    setEditing(item);
    setNotice('');
    setActionError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Sil: onay ister, API'ye DELETE gönderir. Kayıt bağlıysa API 409 döner ve nedeni kullanıcıya gösterilir.
  async function handleDelete(item) {
    if (!window.confirm(`"${item.name}" silinsin mi?`)) return;
    setDeletingId(item.id);
    setActionError(null);
    setNotice('');
    try {
      await config.remove(item.id);
      if (editing?.id === item.id) setEditing(null);
      if (selected?.id === item.id) setSelected(null);
      setNotice(`${item.name} silindi.`);
      items.reload();
    } catch (error) {
      setActionError(error);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <PageHeading title={config.title} description={config.description}>
        <button className="button secondary" onClick={items.reload}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <button className="button primary" onClick={() => openEditor({})}>
          <Icon name="plus" size={18} />
          Yeni {config.singular.toLocaleLowerCase('tr-TR')}
        </button>
      </PageHeading>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      <ErrorMessage error={actionError} />
      {editing && (
        <CatalogEditor
          key={editing.id || 'new'}
          kind={kind}
          config={config}
          item={editing}
          onCancel={() => setEditing(null)}
          onSaved={(saved, isNew) => {
            setEditing(null);
            setNotice(`${saved.name} ${isNew ? 'eklendi' : 'güncellendi'}.`);
            // Kayıt başarılı olunca liste API'den yeniden alınır.
            items.reload();
          }}
        />
      )}
      <Resource resource={items} empty={`Henüz kayıt yok. "Yeni ${config.singular.toLocaleLowerCase('tr-TR')}" ile ekleyebilirsiniz.`}>
        {(data) => (
          <div className="catalog-grid">
            {data.map((item) => (
              <article key={item.id} className="catalog-card">
                <span className="catalog-icon">
                  <Icon name={config.icon} size={25} />
                </span>
                <h2>{item.name}</h2>
                <div className="row-actions">
                  <button className="text-button" onClick={() => openEditor(item)} aria-label={`${item.name} düzenle`}>
                    Düzenle
                  </button>
                  <button
                    className="text-button danger-text"
                    onClick={() => handleDelete(item)}
                    disabled={deletingId === item.id}
                    aria-label={`${item.name} sil`}
                  >
                    {deletingId === item.id ? 'Siliniyor…' : 'Sil'}
                  </button>
                </div>
                {kind === 'trainers' && (
                  <button
                    className="button secondary"
                    style={{ marginTop: 12 }}
                    onClick={() => setSelected(item)}
                    aria-pressed={selected?.id === item.id}
                  >
                    {selected?.id === item.id ? 'Ücret bilgisi açık' : 'Saatlik ücreti yönet'}
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </Resource>
      {kind === 'trainers' && selected && <TrainerFee key={selected.id} trainer={selected} />}
    </>
  );
}
