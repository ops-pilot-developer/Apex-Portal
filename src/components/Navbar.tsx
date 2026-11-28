'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock, Menu, X } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'About College', href: '/about' },
    { label: 'Faculties', href: '/#programs' },
    { label: 'Admissions & Contact', href: '/contact' },
  ];

  return (
    <>
      <div className="h-1.5 w-full bg-gradient-to-r from-[#0044CC] via-[#1D63ED] to-[#F26522]" />
      <header className="sticky top-0 z-50 border-b border-slate-200/90 bg-white/95 backdrop-blur-md shadow-xs">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3.5 group">
            <img src="/logo.jpg" alt="E-Complex College of Science, Commerce and Arts" className="h-12 w-12 rounded-xl object-contain bg-white border border-slate-200 p-1 shadow-2xs" />
            <div>
              <span className="block text-lg sm:text-xl font-extrabold tracking-tight text-[#0044CC] group-hover:text-[#002B80] transition">E-Complex College</span>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600">Science • Commerce • Arts</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={isActive ? 'text-sm font-bold text-[#0044CC] border-b-2 border-[#F26522] pb-0.5 transition' : 'text-sm font-medium text-slate-700 hover:text-[#0044CC] transition'}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link href="/login" className="bg-[#0044CC] hover:bg-[#002B80] text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-md shadow-[#0044CC]/20 flex items-center gap-2 transition">
              <Lock className="w-4 h-4" />
              <span>Portal Login</span>
            </Link>
          </div>

          <button type="button" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-800" aria-label="Toggle Menu">
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-6 py-4 space-y-2.5">
            {navLinks.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={isActive ? 'block py-2 text-sm font-bold text-[#0044CC]' : 'block py-2 text-sm font-medium text-slate-700 hover:text-[#0044CC]'}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="w-full bg-[#0044CC] hover:bg-[#002B80] text-white text-sm font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 mt-2">
              <Lock className="w-4 h-4" />
              <span>Portal Login</span>
            </Link>
          </div>
        )}
      </header>
    </>
  );
}

