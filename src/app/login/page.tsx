'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  Lock,
  Mail,
  ArrowRight,
  Menu,
  X,
  Eye,
  EyeOff,
  Users,
  BookOpen,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Phone,
  Clock,
} from 'lucide-react';

export default function PortalLoginPage() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [role, setRole] = useState<'student' | 'teacher' | 'admin'>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [existingUser, setExistingUser] = useState<{ full_name?: string; role?: string } | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('apex_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.role) {
          setExistingUser(parsed);
        }
      }
    } catch {
      // Ignore malformed storage data
    }
  }, []);

  const redirectByRole = (userRole: string) => {
    if (userRole === 'student') router.push('/student');
    else if (userRole === 'teacher') router.push('/teacher');
    else if (userRole === 'admin') router.push('/admin');
    else router.push('/student');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const cleanEmail = email.trim().toLowerCase();
      const cleanPassword = password.trim();

      const { data, error: dbError } = await supabase
        .from('profiles')
        .select('*')
        .ilike('email', cleanEmail)
        .eq('password', cleanPassword)
        .eq('role', role)
        .maybeSingle();

      if (dbError) {
        setError(`Database error: ${dbError.message}`);
        setLoading(false);
        return;
      }

      if (!data) {
        setError('No matching account found for this email, password, and role.');
        setLoading(false);
        return;
      }

      localStorage.setItem('apex_user', JSON.stringify(data));
      redirectByRole(data.role);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown connection error';
      setError(`Connection error: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoRole: 'student' | 'teacher' | 'admin', demoEmail: string, demoPass: string) => {
    setRole(demoRole);
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  const handleSwitchExistingSession = () => {
    localStorage.removeItem('apex_user');
    setExistingUser(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* STICKY NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <img
              src="/logo.jpg"
              alt="E-Complex College Logo"
              className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
            />
            <div className="leading-tight">
              <span className="block text-sm sm:text-base font-bold text-[#0B1F4A]">
                E-Complex College
              </span>
              <span className="block text-[11px] font-medium text-[#0044CC]">
                Science, Commerce &amp; Arts
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7">
            <Link href="/" className="text-sm font-medium text-slate-700 hover:text-[#0044CC] transition">
              Home
            </Link>
            <Link href="/about" className="text-sm font-medium text-slate-700 hover:text-[#0044CC] transition">
              About Us
            </Link>
            <Link href="/#programs" className="text-sm font-medium text-slate-700 hover:text-[#0044CC] transition">
              Programs
            </Link>
            <Link href="/contact" className="text-sm font-medium text-slate-700 hover:text-[#0044CC] transition">
              Contact Us
            </Link>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/login"
              className="bg-[#0044CC] hover:bg-[#0B1F4A] text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-md shadow-[#0044CC]/20 flex items-center gap-2 transition"
            >
              <Lock className="w-4 h-4" />
              <span>Portal Login</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:border-[#0044CC]"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2.5">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700 hover:text-[#0044CC]"
            >
              Home
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700 hover:text-[#0044CC]"
            >
              About Us
            </Link>
            <Link
              href="/#programs"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700 hover:text-[#0044CC]"
            >
              Programs
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700 hover:text-[#0044CC]"
            >
              Contact Us
            </Link>
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full bg-[#F26522] hover:bg-[#d95516] text-white text-sm font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 transition"
            >
              <Lock className="w-4 h-4" />
              <span>Portal Login</span>
            </Link>
          </div>
        )}
      </header>

      {/* MAIN LOGIN CONTENT */}
      <main className="flex-1 py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Info & Portal Roles (6 cols) */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0044CC]/10 border border-[#0044CC]/20 text-[#0044CC] text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#F26522]" />
                <span>Dedicated Portal Gateway</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1F4A]">
                Sign In to{' '}
                <span className="text-[#0044CC]">E-Complex</span>{' '}
                <span className="text-[#F26522]">Portal</span>
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Access your 1st Year and 2nd Year coaching records with role-based authentication. Choose whether you are signing in as a Student, Teacher, or Head Incharge.
              </p>

              {existingUser && existingUser.role && (
                <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-sm text-[#0B1F4A]">
                    <CheckCircle2 className="w-5 h-5 text-[#0044CC] shrink-0" />
                    <span>
                      Active session found for <strong>{existingUser.full_name || 'User'}</strong> ({existingUser.role})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => redirectByRole(existingUser.role!)}
                      className="bg-[#0044CC] hover:bg-[#0B1F4A] text-white text-xs font-semibold px-3.5 py-2 rounded-lg cursor-pointer transition"
                    >
                      Continue
                    </button>
                    <button
                      type="button"
                      onClick={handleSwitchExistingSession}
                      className="bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer transition"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-4 pt-1">
                <div className="p-4 rounded-2xl bg-white border border-slate-200 flex items-start gap-3.5 shadow-sm">
                  <div className="p-2.5 rounded-xl bg-[#0044CC]/10 shrink-0">
                    <Users className="w-5 h-5 text-[#0044CC]" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#0B1F4A]">Student Portal</h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                      Check test marks, attendance percentage, timetable, fee details, and submit assignments.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-slate-200 flex items-start gap-3.5 shadow-sm">
                  <div className="p-2.5 rounded-xl bg-[#0044CC]/10 shrink-0">
                    <BookOpen className="w-5 h-5 text-[#0044CC]" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#0B1F4A]">Teacher Portal</h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                      Enter student marks, mark daily attendance by batch &amp; subject, and grade assignments.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-slate-200 flex items-start gap-3.5 shadow-sm">
                  <div className="p-2.5 rounded-xl bg-[#F26522]/15 shrink-0">
                    <ShieldCheck className="w-5 h-5 text-[#F26522]" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#0B1F4A]">Head Incharge Admin</h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                      Oversee student &amp; teacher profiles, batch performance, and academy operations.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Login Form Card (6 cols) */}
            <div className="lg:col-span-6">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-lg shadow-slate-200/60 overflow-hidden">
                <div className="h-1.5 w-full bg-gradient-to-r from-[#0B1F4A] via-[#0044CC] to-[#F26522]" />

                <div className="p-6 sm:p-8 space-y-6">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-xl font-bold text-[#0B1F4A]">Portal Sign In</h2>
                      <p className="text-xs text-slate-500 mt-0.5">Select your role and enter credentials</p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                      Supabase Connected
                    </span>
                  </div>

                  {/* Role Selector */}
                  <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-xl bg-slate-100 border border-slate-200">
                    {(['student', 'teacher', 'admin'] as const).map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setRole(item)}
                        className={`py-2.5 text-xs sm:text-sm font-semibold rounded-lg capitalize transition cursor-pointer ${
                          role === item
                            ? item === 'admin'
                              ? 'bg-[#F26522] text-white shadow'
                              : 'bg-[#0044CC] text-white shadow'
                            : 'text-slate-700 hover:bg-white hover:text-[#0B1F4A]'
                        }`}
                      >
                        {item === 'admin' ? 'Head Incharge' : item}
                      </button>
                    ))}
                  </div>

                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Enter portal email"
                          className="w-full bg-[#F8FAFC] text-slate-900 placeholder:text-slate-500 border border-slate-300 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter password"
                          className="w-full bg-[#F8FAFC] text-slate-900 placeholder:text-slate-500 border border-slate-300 rounded-xl pl-10 pr-11 py-3 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="text-slate-600 hover:text-[#0044CC] absolute right-3.5 top-3.5 cursor-pointer"
                          aria-label="Toggle password visibility"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {error && (
                      <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-medium">
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-[#0044CC] hover:bg-[#0B1F4A] disabled:opacity-50 text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-[#0044CC]/20"
                    >
                      <span>{loading ? 'Signing in...' : 'Access Portal'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>

                  {/* Quick Fill Demo Credentials */}
                  <div className="pt-4 border-t border-slate-200 space-y-2.5">
                    <p className="text-xs font-semibold text-slate-600">Quick Fill Demo Accounts:</p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => fillDemo('student', 'ali101@apex.edu.pk', '123456')}
                        className="text-xs font-medium bg-slate-100 hover:bg-[#0044CC] hover:text-white px-3 py-1.5 rounded-lg text-slate-800 border border-slate-200 transition cursor-pointer"
                      >
                        1st Year Student
                      </button>
                      <button
                        type="button"
                        onClick={() => fillDemo('student', 'ayesha204@apex.edu.pk', '123456')}
                        className="text-xs font-medium bg-slate-100 hover:bg-[#0044CC] hover:text-white px-3 py-1.5 rounded-lg text-slate-800 border border-slate-200 transition cursor-pointer"
                      >
                        2nd Year Student
                      </button>
                      <button
                        type="button"
                        onClick={() => fillDemo('teacher', 'teacher@apex.edu.pk', 'teacher123')}
                        className="text-xs font-medium bg-slate-100 hover:bg-[#0044CC] hover:text-white px-3 py-1.5 rounded-lg text-slate-800 border border-slate-200 transition cursor-pointer"
                      >
                        Teacher
                      </button>
                      <button
                        type="button"
                        onClick={() => fillDemo('admin', 'admin@apex.edu.pk', 'admin123')}
                        className="text-xs font-medium bg-[#F26522]/10 hover:bg-[#F26522] hover:text-white px-3 py-1.5 rounded-lg text-[#0B1F4A] border border-[#F26522]/30 transition cursor-pointer"
                      >
                        Head Incharge
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* EXPANDED FOOTER */}
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <img
                  src="/logo.jpg"
                  alt="E-Complex College Logo"
                  className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                />
                <div>
                  <p className="text-sm font-bold text-[#0B1F4A]">E-Complex College</p>
                  <p className="text-xs font-medium text-[#F26522]">Science, Commerce &amp; Arts</p>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Empowering 1st Year and 2nd Year students with quality Intermediate coaching, weekly assessments, and a real-time digital academic portal.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#0B1F4A] mb-3">Quick Links</h3>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>
                  <Link href="/" className="hover:text-[#0044CC]">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-[#0044CC]">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/#programs" className="hover:text-[#0044CC]">
                    Academic Programs
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#0044CC]">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-[#0044CC]">
                    Portal Login
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#0B1F4A] mb-3">Portals &amp; Batches</h3>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>1st Year Pre-Engineering &amp; Pre-Medical</li>
                <li>2nd Year Pre-Engineering &amp; Pre-Medical</li>
                <li>Student Result &amp; Attendance Portal</li>
                <li>Teacher Marks &amp; Grading Dashboard</li>
                <li>Head Incharge Admin Control</li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#0B1F4A] mb-3">Campus Contact</h3>
              <ul className="space-y-2.5 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#0044CC] shrink-0 mt-0.5" />
                  <span>Block 13-D, Gulshan-e-Iqbal, Karachi</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#0044CC] shrink-0" />
                  <span>+92 300 8245910</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#F26522] shrink-0" />
                  <span>admissions@ecomplexcollege.edu.pk</span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#0044CC] shrink-0" />
                  <span>Mon – Sat: 2:00 PM – 9:00 PM</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <p>© 2026 E-Complex College. All rights reserved.</p>
            <p>Digital Academic Management System • 1st &amp; 2nd Year</p>
          </div>
        </div>
      </footer>
    </div>
  );
}