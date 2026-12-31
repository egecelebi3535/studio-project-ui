# Studio Management UI

Bir pilates/yoga stüdyosunun yönetim paneli: üyeler, salonlar, eğitmenler, ders türleri,
ders programı, aidatlar ve raporlar. React + Vite ile yazıldı ve
Studio Management API'ye bağlanır. Veriyi Supabase'den doğrudan değil, API üzerinden alır ve değiştirir.

## Başlangıç reposu

Proje, [goncakoprulu/studio-management-starter](https://github.com/goncakoprulu/studio-management-starter)
reposundan başlatıldı. `Explain the frontend source files in Turkish` commit'i ve ondan önceki commit'ler hocanın hazır kodudur;
sonraki commit'ler benim eklediklerimdir.
Başlangıç reposunun kendi açıklaması: [docs/BASLANGIC-README.md](docs/BASLANGIC-README.md).

## Çalıştırma

1. Önce [studio-project-api](https://github.com/egecelebi3535/studio-project-api) projesini başlatın (README’deki adımlar). Swagger: http://localhost:5050/swagger
2. Bu klasörde Node.js 22.12 veya üzeriyle:

```sh
npm ci
npm run dev
```

3. Panel: http://localhost:5173
4. API başka adresteyse `.env.example` dosyasını örnek alıp `.env.local` içinde `VITE_API_URL` değerini değiştirin.

Derleme: `npm run build` — Testler: `npm test`

## Dosya düzeni

| Klasör | Görevi |
|---|---|
| `src/pages/` | Sayfalar (Üyeler, Salonlar, Ders Programı, Raporlar…) ve ekran akışları |
| `src/components/` | Tekrar kullanılan parçalar: TopNav (üst menü), ScheduleTable, SessionMembers, EditForm… |
| `src/layouts/DashboardLayout.jsx` | Üst menü, sayfa içeriği ve alt bilgi için ortak yerleşim |
| `src/styles.css`, `src/studio-theme.css` | Yerleşim ve koyu tema renkleri |
| `src/services/` | API istekleri; her konu kendi servis dosyasında |
| `src/api.js` | Ortak istek fonksiyonu ve hata mesajları |
| `src/App.jsx` | Adresteki `#sayfa/üyeId` bilgisine göre sayfayı seçer |

İstek yolu örneği (üye silme):
`MembersPage.jsx → handleDelete` → `member.service.js → deleteMember` → `api.js → request` →
Network'te `DELETE /api/members/deleteMember/{id}`.

## Hazır gelenler ve benim eklediklerim

| Ekran | Hazır | Eklediğim |
|---|---|---|
| Üyeler | Listeleme, ekleme, düzenleme | **Sil** butonu: onay, API çağrısı, listeyi yenileme, hata mesajı |
| Salonlar / Eğitmenler / Ders Türleri | Listeleme | **Yeni, Düzenle, Sil**; yeni eğitmende saatlik ücret; 409 mesajının gösterilmesi |
| Ders Programı | Oturum ekleme, düzenleme | Oturum **Sil**, **Katılımcılar** paneli (derse üye ekleme / kaydı kaldırma) |
| Aidatlar | Aidat girme, ödendi/bekliyor | **Ödeme tarihi**, **Bu dönem kaydını sil** |
| Raporlar | – | **Yeni sayfa**: haftalık/aylık tahsilat, bekleyen aidatlar, aidat durumu tablosu |
| Ek özellik | – | **Excel'e aktar**: Türkçe Excel'de açılan CSV (`utils/exportCsv.js`) |
| Görünüm | Açık renkli tema, sol menü | **Koyu tema**, üstte menü (telefonda ☰ ile açılır), ders renk noktaları, yeni logo |

Formlarda boş ad gibi geçersiz girişler hem arayüzde hem API'de engellenir;
yükleniyor, boş liste ve hata durumları `components/Feedback.jsx` ile gösterilir.

## Sunum sonrası değişiklikler

Sunumdan sonra projeye yeni bir özellik eklenmedi ve kodda düzeltme yapılmadı. Uygulama sunumda gösterilen haliyle teslim edilmiştir.
