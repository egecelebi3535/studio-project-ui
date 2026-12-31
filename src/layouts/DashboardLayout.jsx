// Ortak yerleşim: üst menü, sayfa içeriği ve alt bilgi; children içine o anki sayfa gelir.
import { useEffect, useRef, useState } from 'react';
import TopNav from '../components/TopNav.jsx';
import AppFooter from '../components/AppFooter.jsx';

export default function DashboardLayout({ page, children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const contentRef = useRef(null);

  function closeMenu(restoreFocus = false) {
    setMenuOpen(false);
    if (restoreFocus) document.getElementById('menu-toggle')?.focus();
  }

  useEffect(() => {
    if (!menuOpen) return;
    document.querySelector('#main-navigation [aria-current="page"]')?.focus();
    function handleKey(event) {
      if (event.key === 'Escape') closeMenu(true);
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [menuOpen]);

  return <div className="app-shell">
    <a className="skip-link" href="#main-content" onClick={(event) => {
      event.preventDefault();
      contentRef.current?.focus();
    }}>İçeriğe geç</a>
    <TopNav page={page} open={menuOpen}
      onToggle={() => menuOpen ? closeMenu(true) : setMenuOpen(true)}
      onNavigate={() => {
        if (menuOpen) {
          closeMenu();
          contentRef.current?.focus();
        }
      }} />
    {menuOpen && <button type="button" tabIndex={-1} className="menu-backdrop" aria-label="Menüyü kapat" onClick={() => closeMenu(true)} />}
    <main ref={contentRef} id="main-content" tabIndex={-1}>{children}</main>
    <AppFooter />
  </div>;
}
