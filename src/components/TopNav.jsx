// Üstteki menü: logo, sayfa bağlantıları ve küçük ekranda açılıp kapanan menü düğmesi.
import Icon from './Icon.jsx';

// [sayfa kimliği, menüdeki ad, simge]
const groups = [
  { label: 'Günlük işler', links: [
    ['home', 'Genel Bakış', 'home'], ['sessions', 'Ders Programı', 'calendar'],
    ['members', 'Üyeler', 'members'], ['registrations', 'Ders Kayıtları', 'check'],
    ['dues', 'Aidatlar', 'dues'], ['reports', 'Raporlar', 'chart'],
  ] },
  { label: 'Stüdyo ayarları', links: [
    ['rooms', 'Salonlar', 'rooms'], ['trainers', 'Eğitmenler', 'trainers'],
    ['lessons', 'Ders Türleri', 'lessons'],
  ] },
];

export const navigation = groups.flatMap((group) => group.links);

export default function TopNav({ page, open, onToggle, onNavigate }) {
  return <header className="topnav">
    <div className="topnav-bar">
      <a className="brand" href="#home" onClick={onNavigate}>
        {/* Logo: pilates çemberi (iki yanında tutma yastıkları olan halka) */}
        <svg className="brand-mark" viewBox="0 0 44 44" aria-hidden="true">
          <circle cx="22" cy="22" r="15" fill="none" stroke="currentColor" strokeWidth="3.5" />
          <rect x="3" y="15" width="6" height="14" rx="3" fill="currentColor" />
          <rect x="35" y="15" width="6" height="14" rx="3" fill="currentColor" />
        </svg>
        <span className="brand-name">Studio<span>Pilates</span></span>
      </a>
      <a className="button topnav-cta" href="#sessions/new"><Icon name="plus" size={18} /> <span>Yeni oturum</span></a>
      <button id="menu-toggle" type="button" className="icon-button menu-button" aria-label={open ? 'Menüyü kapat' : 'Menüyü aç'} aria-expanded={open} aria-controls="main-navigation" onClick={onToggle}>
        <Icon name={open ? 'close' : 'menu'} />
      </button>
    </div>
    <nav id="main-navigation" aria-label="Ana menü" className={`topnav-links ${open ? 'is-open' : ''}`}>
      {groups.map(({ label, links }) => <div className="nav-group" key={label} role="group" aria-label={label}>
        {links.map(([id, linkLabel, icon]) => <a key={id} href={`#${id}`} onClick={onNavigate} aria-current={page === id ? 'page' : undefined} className={`nav-pill ${page === id ? 'active' : ''}`}>
          <Icon name={icon} size={18} />{linkLabel}
        </a>)}
      </div>)}
    </nav>
  </header>;
}
