'use client';

import React from 'react';
import Link from 'next/link';
import { GraduationCap, MapPin, Phone, Mail, Clock } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="bg-[#0044CC] p-2 rounded-xl">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <span className="text-lg font-bold  text-slate-900">E-Complex College</span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Empowering 1st Year and 2nd Year students with quality Intermediate coaching, weekly assessments, and a real-time digital academic portal.
          </p>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-bold uppercase tracking-wider text-slate-800">Quick Links</h4>
          <ul className="space-y-2.5 text-sm text-slate-600">
            <li>
              <Link href="/" className="hover:text-[#0044CC] transition">
                Home
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#0044CC] transition">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/#programs" className="hover:text-[#0044CC] transition">
                Academic Programs
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[#0044CC] transition">
                Contact Us
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-[#0044CC] transition">
                Portal Login
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-bold uppercase tracking-wider text-slate-800">Portals &amp; Batches</h4>
          <ul className="space-y-2.5 text-sm text-slate-600">
            <li>1st Year Pre-Engineering &amp; Pre-Medical</li>
            <li>2nd Year Pre-Engineering &amp; Pre-Medical</li>
            <li>Student Result &amp; Attendance Portal</li>
            <li>Teacher Marks &amp; Grading Dashboard</li>
            <li>Head Incharge Admin Control</li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-bold uppercase tracking-wider text-slate-800">Campus Info</h4>
          <ul className="space-y-2.5 text-sm text-slate-600">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#0044CC] shrink-0 mt-1" />
              <span>E-Complex College, Gulshan-e-Hadeed, Phase 1, Karachi </span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#0044CC] shrink-0" />
              <span>+92 323-2726055</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#F26522] shrink-0" />
              <span>admissions@ecomplexcollege.edu.pk</span>
            </li>
            <li className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-sky-400 shrink-0" />
              <span>Mon – Sat: 2:00 PM – 9:00 PM</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 E-Complex College. All rights reserved.</p>
          <p>Digital Academic Management System • 1st &amp; 2nd Year</p>
        </div>
      </div>
    </footer>
  );
}






