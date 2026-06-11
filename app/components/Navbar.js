'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';

const navLinks = [
  { href: '/',               label: 'HOME' },
  { href: '/about',          label: 'ABOUT US' },
  { href: '/our-alaichi',    label: 'OUR ALAICHI' },
  { href: '/buyer-portal',   label: 'BUYER PORTAL' },
  { href: '/farmer-portal',  label: 'FARMER PORTAL' },
  { href: '/live-prices',    label: 'LIVE PRICES' },
];

export default function Navbar() {
  const pathname   = usePathname();
  const [open, setOpen] = useState(false);

  // Close menu on route change
  useEffect(() => { setOpen(false); }, [pathname]);

  return (
    <header className="site-header">
      <Link href="/" className="logo">
        🌾 ALAICHI<span>NEPAL</span>
      </Link>

      {/* Desktop nav */}
      <nav className="site-nav">
        <ul>
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className={pathname === link.href ? 'active' : ''}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Hamburger button — mobile only */}
      <button className="nav-hamburger" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
        <span className={`ham-line ${open ? 'open' : ''}`}></span>
        <span className={`ham-line ${open ? 'open' : ''}`}></span>
        <span className={`ham-line ${open ? 'open' : ''}`}></span>
      </button>

      {/* Mobile menu */}
      {open && (
        <div className="nav-mobile">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href}
              className={`nav-mobile-link ${pathname === link.href ? 'active' : ''}`}>
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
