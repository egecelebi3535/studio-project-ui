// Salon ve ders türlerini listeleyen, ekleyen, güncelleyen ve silen istekleri bir araya getirir.
import { request } from '../api.js';

export function getRooms(options) {
  return request('/api/rooms/getRooms', options);
}

export function createRoom(name) {
  return request('/api/rooms/createRoom', { method: 'POST', body: { name: name.trim() } });
}

export function updateRoom(roomId, name) {
  return request(`/api/rooms/updateRoom/${roomId}`, { method: 'PUT', body: { name: name.trim() } });
}

// Salona bağlı oturum varsa API 409 döner; hata mesajı sayfada gösterilir.
export function deleteRoom(roomId) {
  return request(`/api/rooms/deleteRoom/${roomId}`, { method: 'DELETE' });
}

export function getLessonTypes(options) {
  return request('/api/lesson-types/getLessonTypes', options);
}

export function createLessonType(name) {
  return request('/api/lesson-types/createLessonType', { method: 'POST', body: { name: name.trim() } });
}

export function updateLessonType(lessonTypeId, name) {
  return request(`/api/lesson-types/updateLessonType/${lessonTypeId}`, { method: 'PUT', body: { name: name.trim() } });
}

export function deleteLessonType(lessonTypeId) {
  return request(`/api/lesson-types/deleteLessonType/${lessonTypeId}`, { method: 'DELETE' });
}
