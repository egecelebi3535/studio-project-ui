// Raporlar sayfasının tahsilat özeti ve aylık aidat durumu isteklerini API'ye bağlar.
import { request } from '../api.js';

// Toplamlar API'de hesaplanır; arayüz yalnızca sonucu gösterir.
export function getCollectionReport(date, options) {
  const query = date ? `?date=${date}` : '';
  return request(`/api/reports/getCollectionReport${query}`, options);
}

export function getDuesStatus(period, options) {
  const query = period ? `?period=${period}` : '';
  return request(`/api/reports/getDuesStatus${query}`, options);
}
