'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { Icon } from '@/components/Icon';

interface NavChild { href: string; label: string; exact?: boolean; }
interface NavGroup { key: string; label: string; href?: string; exact?: boolean; children?: NavChild[]; }

export function Navbar() {
  const { user, logout, hasAnyRole, canManagePersonnel, hasRole, isAdmin } = useAuth();
  const { t, lang, setLang } = useI18n();
  const router = useRouter();
  const pathname = usePathname();

  const [userOpen, setUserOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const closeAll = () => { setUserOpen(false); setOpenGroup(null); };
    document.addEventListener('click', closeAll);
    return () => document.removeEventListener('click', closeAll);
  }, []);

  useEffect(() => { setMobileOpen(false); setOpenGroup(null); }, [pathname]);

  const initials = user ? `${user.nom?.charAt(0) || ''}${user.prenom?.charAt(0) || ''}`.toUpperCase() : '';

  const canCreateBeneficiaire = hasAnyRole(['ROLE_ADMIN', 'ROLE_ASSISTANTE_SOCIALE']);
  const canSeeEntites = hasAnyRole(['ROLE_ADMIN', 'ROLE_DELEGUE', 'ROLE_CHEF_SERVICE', 'ROLE_CHEF_DIVISION', 'ROLE_COORDINATION']);
  const canSeePersonnel = canManagePersonnel() || hasRole('ROLE_COORDINATION');

  const navGroups: NavGroup[] = [
    { key: 'dashboard', label: t('NAV.DASHBOARD'), href: '/dashboard' },
    {
      key: 'beneficiaires',
      label: t('NAV.BENEFICIAIRES'),
      children: [
        { href: '/beneficiaires', label: t('MENU.RECHERCHE') },
        ...(canCreateBeneficiaire ? [{ href: '/beneficiaires/add', label: t('MENU.INSCRIPTION'), exact: false }] : []),
      ],
    },
    ...(canSeeEntites ? [{
      key: 'entites',
      label: t('NAV.ETABLISSEMENTS'),
      children: [
        { href: '/etablissements', label: t('MENU.ETABLISSEMENTS') },
        { href: '/partenaires', label: t('MENU.PARTENAIRES') },
        { href: '/subventions', label: t('MENU.SUBVENTIONS') },
        { href: '/etablissements/map', label: t('MENU.CARTOGRAPHIE'), exact: false },
      ],
    }] : []),
    ...(canSeePersonnel ? [{
      key: 'personnel',
      label: t('NAV.PERSONNEL'),
      children: [
        { href: '/personnel', label: t('MENU.PERSONNEL') },
        { href: '/formations', label: t('MENU.FORMATION_CONTINUE') },
      ],
    }] : []),
    ...(isAdmin() ? [{
      key: 'admin',
      label: t('NAV.ADMIN'),
      children: [
        { href: '/admin/users', label: t('MENU.UTILISATEURS') },
        { href: '/programmes', label: t('MENU.PROGRAMMES') },
      ],
    }] : []),
  ];

  function isActive(href: string, exact = true) {
    return exact ? pathname === href : pathname.startsWith(href);
  }
  function groupActive(group: NavGroup) {
    if (group.href) return isActive(group.href);
    return !!group.children?.some(c => isActive(c.href, c.exact));
  }

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    router.push(`/beneficiaires?q=${encodeURIComponent(q)}`);
  }

  function toggleGroup(e: React.MouseEvent, key: string) {
    // React delegates clicks to a single listener on `document`, same node as
    // our own close-on-outside-click listener below — stopPropagation() alone
    // doesn't stop a later listener on that SAME node from firing (only
    // stopImmediatePropagation() does), so without this the dropdown opens
    // and is immediately closed by closeAll on the very same click.
    e.nativeEvent.stopImmediatePropagation();
    setUserOpen(false);
    setOpenGroup(g => (g === key ? null : key));
  }
  function toggleUser(e: React.MouseEvent) {
    e.nativeEvent.stopImmediatePropagation();
    setOpenGroup(null);
    setUserOpen(o => !o);
  }

  return (
    <div className="navbar">
      <div className="bar">
        <Link href="/dashboard" className="brand">
          <img src="/entraide-logo-mark.png" alt="Entraide Nationale" />
          <span>SIIPE</span>
        </Link>

        <nav className="nav-groups">
          {navGroups.map(group => group.href ? (
            <Link key={group.key} href={group.href} className={`nav-item ${groupActive(group) ? 'active' : ''}`}>
              {group.label}
            </Link>
          ) : (
            <div key={group.key} className="dropdown">
              <button className={`nav-item ${groupActive(group) ? 'active' : ''}`} onClick={e => toggleGroup(e, group.key)}>
                {group.label}
                <Icon name="expand_more" />
              </button>
              <div className={`dropdown-menu ${openGroup === group.key ? 'show' : ''}`}>
                {group.children?.map(child => (
                  <Link key={child.href} href={child.href} className={`dropdown-item ${isActive(child.href, child.exact) ? 'active' : ''}`}>
                    {child.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <span className="spacer" />

        <form className="search" onSubmit={onSearch}>
          <Icon name="search" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            name="q"
            placeholder={t('NAV.SEARCH_PLACEHOLDER')}
          />
        </form>

        <div className="lang-switch">
          <button className={lang === 'fr' ? 'active' : ''} onClick={() => setLang('fr')}>FR</button>
          <button className={lang === 'ar' ? 'active' : ''} onClick={() => setLang('ar')}>ع</button>
        </div>

        <div className="dropdown">
          <button className="avatar-btn" onClick={toggleUser}>
            <span className="avatar">{initials}</span>
          </button>
          <div className={`dropdown-menu end ${userOpen ? 'show' : ''}`}>
            <div className="dropdown-header">
              <span className="avatar avatar-lg">{initials}</span>
              <div>
                <strong>{user?.nom} {user?.prenom}</strong>
                <small>{user?.email}</small>
              </div>
            </div>
            <hr />
            <button className="dropdown-item logout" onClick={logout}>
              <Icon name="logout" />
              {t('NAV.LOGOUT')}
            </button>
          </div>
        </div>

        <button className="icon-btn menu-btn" onClick={() => setMobileOpen(o => !o)}>
          <Icon name={mobileOpen ? 'close' : 'menu'} />
        </button>
      </div>

      {mobileOpen && (
        <nav className="mobile-nav">
          {navGroups.map(group => (
            <div key={group.key} className="mobile-group">
              {group.href ? (
                <Link href={group.href} className={`mobile-item ${groupActive(group) ? 'active' : ''}`}>{group.label}</Link>
              ) : (
                <>
                  <div className="mobile-group-title">{group.label}</div>
                  {group.children?.map(child => (
                    <Link key={child.href} href={child.href} className={`mobile-item ${isActive(child.href, child.exact) ? 'active' : ''}`}>{child.label}</Link>
                  ))}
                </>
              )}
            </div>
          ))}
        </nav>
      )}

      <style jsx>{`
        .navbar {
          background: var(--color-white);
          border-bottom: 1px solid var(--color-border);
          position: fixed;
          top: 0; left: 0; right: 0;
          z-index: 1100;
        }
        .bar {
          height: var(--header-height);
          display: flex;
          align-items: center;
          padding: 0 var(--space-5);
          gap: var(--space-2);
        }
        /* .brand is rendered on next/link's <Link>, a custom component —
           styled-jsx only auto-scopes native tags, so these must be :global()
           or they silently never match. */
        :global(.brand) {
          display: flex; align-items: center; gap: 10px; flex-shrink: 0;
          text-decoration: none; margin-inline-end: var(--space-4);
        }
        :global(.brand img) { width: 30px; height: 30px; border-radius: var(--radius-sm); background: var(--color-primary-surface); padding: 3px; object-fit: contain; }
        :global(.brand span) { font-weight: 700; font-size: 15px; color: var(--color-primary); letter-spacing: 0.2px; }

        .nav-groups { display: flex; gap: 2px; align-items: center; }
        @media (max-width: 1024px) { .nav-groups { display: none; } }

        :global(.nav-item) {
          display: inline-flex; align-items: center; gap: 4px;
          background: none; border: none; cursor: pointer; text-decoration: none;
          padding: 10px 14px; border-radius: var(--radius-sm);
          font-size: 13.5px; font-weight: 500; color: var(--color-text-secondary);
          font-family: inherit; white-space: nowrap;
          transition: background 0.15s ease, color 0.15s ease;
        }
        :global(.nav-item .material-icons) { font-size: 16px; }
        :global(.nav-item:hover) { background: var(--color-surface-2); color: var(--color-text); }
        :global(.nav-item.active) { background: var(--color-primary); color: white; font-weight: 600; }

        .spacer { flex: 1; }
        .dropdown { position: relative; }

        .search {
          display: flex; align-items: center; gap: 8px;
          background: var(--color-surface-2);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-pill);
          padding: 7px 14px;
          max-width: 260px;
          width: 100%;
        }
        .search :global(.material-icons) { font-size: 16px; color: var(--color-text-tertiary); flex-shrink: 0; }
        .search input {
          border: none; background: none; outline: none; color: var(--color-text);
          font-size: var(--font-sm); font-family: inherit; width: 100%;
        }
        .search input::placeholder { color: var(--color-text-tertiary); }
        @media (max-width: 1024px) { .search { display: none; } }

        .lang-switch {
          display: flex; background: var(--color-surface-2); border: 1px solid var(--color-border);
          border-radius: var(--radius-pill); padding: 3px; gap: 2px; flex-shrink: 0;
        }
        .lang-switch button {
          border: none; background: none; padding: 5px 11px; border-radius: var(--radius-pill);
          font-size: 12px; font-weight: 600; color: var(--color-text-tertiary); cursor: pointer;
          font-family: inherit;
        }
        .lang-switch button.active { background: var(--color-primary); color: white; }

        .avatar-btn {
          background: none; border: none; cursor: pointer; padding: 0;
          display: flex; align-items: center; border-radius: 50%;
        }
        .avatar {
          width: 32px; height: 32px; border-radius: 50%;
          background: var(--color-primary-surface);
          color: var(--color-primary-dark);
          display: flex; align-items: center; justify-content: center;
          font-size: 12px; font-weight: 700; letter-spacing: 0.3px;
          flex-shrink: 0;
        }
        .avatar-lg { width: 40px; height: 40px; font-size: 15px; }

        .dropdown-menu {
          display: none;
          position: absolute;
          top: calc(100% + 8px);
          inset-inline-start: 0;
          background: white;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-lg);
          min-width: 200px;
          z-index: 9999;
          overflow: hidden;
          flex-direction: column;
          padding: 6px;
        }
        .dropdown-menu.end { inset-inline-start: auto; inset-inline-end: 0; min-width: 220px; padding: 0; }
        .dropdown-menu.show { display: flex; }

        :global(.dropdown-item) {
          background: none; border: none; cursor: pointer; text-decoration: none;
          padding: 10px 12px; text-align: start; font-size: 13.5px; color: var(--color-text);
          display: flex; align-items: center; gap: var(--space-3); width: 100%;
          font-family: inherit; border-radius: var(--radius-sm);
          transition: background 0.15s ease;
        }
        :global(.dropdown-item:hover) { background: var(--color-surface-2); }
        :global(.dropdown-item.active) { background: var(--color-primary-surface); color: var(--color-primary); font-weight: 600; }
        .dropdown-menu.end :global(.dropdown-item) { border-radius: 0; padding: 12px 16px; }
        .dropdown-menu.end :global(.dropdown-item:hover) { background: var(--color-surface-2); }
        :global(.dropdown-item.logout) { color: var(--color-danger); }

        .dropdown-header {
          padding: var(--space-4);
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }
        .dropdown-header strong { display: block; color: var(--color-text); font-size: var(--font-sm); font-weight: 600; }
        .dropdown-header small { color: var(--color-text-secondary); font-size: var(--font-xs); }
        hr { margin: 0; border: none; border-top: 1px solid var(--color-border); }

        .icon-btn {
          background: none; border: none; cursor: pointer;
          color: var(--color-text); display: flex; align-items: center;
          padding: 8px; border-radius: 50%;
          transition: background 0.15s ease;
        }
        .icon-btn:hover { background: var(--color-surface-2); }
        .menu-btn { display: none; }
        @media (max-width: 1024px) { .menu-btn { display: flex; } }

        .mobile-nav {
          display: flex; flex-direction: column; gap: 2px;
          padding: 12px 16px 16px; border-top: 1px solid var(--color-border);
          max-height: calc(100vh - var(--header-height));
          overflow-y: auto;
        }
        .mobile-group-title {
          font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px;
          color: var(--color-text-tertiary); padding: 10px 10px 4px;
        }
        :global(.mobile-item) {
          display: block; text-decoration: none; padding: 10px; border-radius: var(--radius-sm);
          font-size: 13.5px; font-weight: 500; color: var(--color-text);
        }
        :global(.mobile-item.active) { background: var(--color-primary); color: white; font-weight: 600; }
      `}</style>
    </div>
  );
}
