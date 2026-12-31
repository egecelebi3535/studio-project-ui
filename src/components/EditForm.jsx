// Alan tanımlarından form üretir; neyin kaydedileceğini sayfanın verdiği onSave belirler.
import { useState } from 'react';
import { ApiError } from '../api.js';
import { ErrorMessage } from './Feedback.jsx';

// Tutar alanındaki yazıyı sayıya çevirir: "1250,50" → 1250.5
const toNumber = (value) => Number(String(value).trim().replace(',', '.'));

// Tarayıcının alan kontrolüne göre kullanıcıya hatanın nedenini söyleyen mesajı üretir.
function invalidMessage(input) {
  const label = input?.closest('label')?.querySelector('span')?.textContent || 'Bu alan';
  const v = input?.validity;
  if (!v) return 'Form bilgilerini kontrol edin.';
  if (input.tagName === 'SELECT' && v.valueMissing) return `${label}: listeden bir seçim yapın.`;
  if (v.valueMissing || (input.tagName === 'INPUT' && input.value.trim() === '')) return `${label} boş bırakılamaz.`;
  if (v.patternMismatch && /[^\d\s.,]/.test(input.value)) return `${label}: harf veya işaret yazılamaz, yalnızca rakam girin (örnek: 1000).`;
  if (v.patternMismatch) return `${label}: en fazla iki ondalık basamak girin (örnek: 1250,50).`;
  if (v.tooShort) return `${label} en az ${input.minLength} karakter olmalıdır.`;
  if (v.tooLong) return `${label} en fazla ${input.maxLength} karakter olabilir.`;
  return `${label} geçerli değil.`;
}

// Tutar alanları için sınır kontrolü (tarayıcı metin kutusunda en az / en fazla değeri bakmaz).
function rangeMessage(fields, values) {
  for (const field of fields) {
    if (!field.numeric) continue;
    const amount = toNumber(values[field.name]);
    if (amount < field.numeric.min) return `${field.label} en az ${field.numeric.min} olmalıdır.`;
    if (amount > field.numeric.max) return `${field.label} en fazla ${field.numeric.max.toLocaleString('tr-TR')} olabilir.`;
  }
  return null;
}

export default function EditForm({ initial, fields, onSave, label = 'Değişiklikleri kaydet', onCancel }) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const change = (name, value) => { setValues((v) => ({ ...v, [name]: value })); setSuccess(false); setError(null); };
  async function submit(event) {
    event.preventDefault();
    setError(null); setSuccess(false);
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      // İlk hatalı alanı bulur ve o alana özel mesaj gösterir (ör. tutara harf yazıldıysa).
      const invalid = form.querySelector('input:invalid, select:invalid, textarea:invalid');
      setError(new ApiError(invalidMessage(invalid), 400));
      invalid?.focus();
      return;
    }
    if (typeof values.name === 'string' && values.name.trim().length < 2) {
      setError(new ApiError('Ad en az 2 karakter olmalıdır; yalnızca boşluk olamaz.', 400)); return;
    }
    // Üye, eğitmen ve ders türü adı yalnızca rakamdan oluşamaz (ör. "123"); en az bir harf gerekir.
    const digitsOnly = fields.find((field) => field.requireLetter && !/\p{L}/u.test(values[field.name]));
    if (digitsOnly) { setError(new ApiError(`${digitsOnly.label} yalnızca rakam veya işaretten oluşamaz; en az bir harf içermelidir.`, 400)); return; }
    const outOfRange = rangeMessage(fields, values);
    if (outOfRange) { setError(new ApiError(outOfRange, 400)); return; }
    // Tutar alanları sayıya çevrilerek gönderilir; virgüllü yazım da kabul edilir.
    const data = { ...values };
    for (const field of fields) if (field.numeric) data[field.name] = toNumber(values[field.name]);
    setBusy(true);
    try { await onSave(data); setSuccess(true); }
    catch (failure) { setError(failure); }
    finally { setBusy(false); }
  }
  return <form className="edit-form" onSubmit={submit} noValidate>
    <fieldset disabled={busy}>
      <div className="form-grid">{fields.map((field) => {
        const { name, label: fieldLabel, type = 'text', options = [], help, numeric, requireLetter, ...rest } = field;
        if (type === 'checks') return <fieldset key={name} className="checks"><legend>{fieldLabel}</legend>{options.map((option) => <label key={option.id} className="check-label"><input type="checkbox" checked={values[name].includes(option.id)} onChange={(e) => change(name, e.target.checked ? [...values[name], option.id] : values[name].filter((id) => id !== option.id))}/>{option.name}</label>)}{help && <small>{help}</small>}</fieldset>;
        if (type === 'checkbox') return <label key={name} className="check-label"><input type="checkbox" checked={values[name]} onChange={(e) => change(name, e.target.checked)}/>{fieldLabel}</label>;
        return <label key={name} className="field"><span>{fieldLabel}</span>{type === 'select' ? <select value={values[name]} onChange={(e) => change(name, e.target.value)} {...rest}><option value="">Seçiniz</option>{options.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}</select> : <input type={type} value={values[name]} onChange={(e) => change(name, e.target.value)} {...rest}/>} {help && <small>{help}</small>}</label>;
      })}</div>
      <ErrorMessage error={error} />
      {success && <p className="success" role="status">Değişiklikler kaydedildi.</p>}
      <div className="form-actions"><button className="button primary" type="submit">{busy ? 'Kaydediliyor…' : label}</button>{onCancel && <button className="button secondary" type="button" onClick={onCancel}>Vazgeç</button>}</div>
    </fieldset>
  </form>;
}

export const nameField = { name: 'name', label: 'Üye adı', required: true, minLength: 2, maxLength: 100, autoComplete: 'off', requireLetter: true };
// Tutar alanı: metin kutusu + rakam deseni. Böylece "boş" ile "harf yazıldı" ayrı ayrı anlaşılır.
export const amountField = (name, label) => ({ name, label, type: 'text', inputMode: 'decimal', autoComplete: 'off', required: true, pattern: '\\s*\\d+([.,]\\d{1,2})?\\s*', numeric: { min: 0, max: 1000000 }, help: 'Türk lirası · Örnek: 1000 veya 1250,50' });
