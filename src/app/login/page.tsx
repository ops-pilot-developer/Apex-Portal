'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  GraduationCap,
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
    <div className="min-h-screen bg-[#F8FAFC] text-white flex flex-col">
      {/* STICKY NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="bg-[#0044CC] p-2.5 rounded-xl shadow-lg shadow-blue-600/20">
              <GraduationCap className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight  text-slate-900">E-Complex College</h1>
              <p className="text-xs text-slate-600">1st Year and 2nd Year Academic Portal</p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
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
              className="bg-blue-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-blue-600/25 flex items-center gap-2 transition"
            >
              <Lock className="w-4 h-4" />
              <span>Login</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl bg-white border border-slate-200 text-slate-700"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-6 py-4 space-y-3">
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
              className="w-full bg-[#0044CC] hover:bg-[#003399] text-white text-sm font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              <span>Portal Login</span>
            </Link>
          </div>
        )}
      </header>

      {/* MAIN LOGIN CONTENT */}
      <main className="flex-1 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(79,70,229,0.18),_transparent_55%)] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 py-14 lg:py-20 grid lg:grid-cols-12 gap-12 items-center relative">
          {/* Left Info & Portal Roles (6 cols) */}
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-300 bg-blue-50 border border-blue-200 px-3.5 py-1.5 rounded-full">
              Dedicated Portal Gateway
            </span>

            <h2 className="text-4xl sm:text-5xl font-extrabold leading-tight">
              Sign In to Your <span className="text-[#0044CC]">Academic Workspace</span>.
            </h2>

            <p className="text-slate-700 text-base sm:text-lg leading-relaxed">
              Access your 1st Year and 2nd Year coaching records with role-based authentication. Choose whether you are signing in as a Student, Teacher, or Head Incharge.
            </p>

            {existingUser && existingUser.role && (
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-sm text-blue-300">
                  <CheckCircle2 className="w-5 h-5 text-[#0044CC] shrink-0" />
                  <span>
                    Active session found for <strong>{existingUser.full_name || 'User'}</strong> ({existingUser.role})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => redirectByRole(existingUser.role!)}
                    className="bg-[#0044CC] hover:bg-[#003399] text-white text-xs font-semibold px-3.5 py-2 rounded-lg cursor-pointer"
                  >
                    Continue
                  </button>
                  <button
                    type="button"
                    onClick={handleSwitchExistingSession}
                    className="bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-3.5 pt-2">
              <div className="bg-white/80 border border-slate-200 p-4 rounded-2xl flex items-start gap-4">
                <div className="bg-blue-50 border border-blue-200 p-2.5 rounded-xl">
                  <Users className="w-5 h-5 text-[#0044CC]" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Student Portal (/student)</h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Check test marks, attendance percentage, timetable, fee details, and submit assignments.
                  </p>
                </div>
              </div>

              <div className="bg-white/80 border border-slate-200 p-4 rounded-2xl flex items-start gap-4">
                <div className="bg-blue-50 border border-blue-200 p-2.5 rounded-xl">
                  <BookOpen className="w-5 h-5 text-[#0044CC]" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Teacher Portal (/teacher)</h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Enter student marks, mark daily attendance by batch & subject, and grade assignments.
                  </p>
                </div>
              </div>

              <div className="bg-white/80 border border-slate-200 p-4 rounded-2xl flex items-start gap-4">
                <div className="bg-orange-50 border border-orange-200 p-2.5 rounded-xl">
                  <ShieldCheck className="w-5 h-5 text-[#F26522]" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Head Incharge Portal (/admin)</h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Oversee student & teacher profiles, batch performance, and academy operations.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Login Form Card (6 cols) */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 shadow-2xl">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-2xl font-bold">Portal Login</h3>
              <span className="text-xs bg-blue-50 text-[#0044CC] border border-blue-200 px-2.5 py-1 rounded-full">
                Supabase Connected
              </span>
            </div>
            <p className="text-sm text-slate-600 mb-6">Select your role and enter your credentials</p>

            {/* Role Selector */}
            <div className="grid grid-cols-3 gap-2 bg-[#F8FAFC] p-1.5 rounded-xl mb-6 border border-slate-200">
              {(['student', 'teacher', 'admin'] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setRole(item)}
                  className={`py-2.5 text-sm font-semibold rounded-lg capitalize transition cursor-pointer ${
                    role === item
                      ? 'bg-[#0044CC] text-white shadow'
                      : 'text-slate-600 hover:text-white'
                  }`}
                >
                  {item === 'admin' ? 'Head Incharge' : item}
                </button>
              ))}
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm text-slate-700 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter portal email"
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl pl-10 pr-11 py-3 text-sm focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-slate-600 hover:text-white absolute right-3.5 top-3.5 cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-2.5 rounded-xl">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#0044CC] hover:bg-[#003399] disabled:opacity-50 text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-blue-600/20"
              >
                {loading ? 'Signing in...' : 'Access Portal'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick Fill Demo Credentials */}
            <div className="mt-6 pt-6 border-t border-slate-200">
              <p className="text-xs text-slate-600 mb-3">Quick Fill Demo Credentials:</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo('student', 'ali101@apex.edu.pk', '123456')}
                  className="text-xs bg-slate-100 hover:bg-slate-700 px-3 py-1.5 rounded-lg text-slate-700 cursor-pointer"
                >
                  1st Year Student
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('student', 'ayesha204@apex.edu.pk', '123456')}
                  className="text-xs bg-slate-100 hover:bg-slate-700 px-3 py-1.5 rounded-lg text-slate-700 cursor-pointer"
                >
                  2nd Year Student
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('teacher', 'teacher@apex.edu.pk', 'teacher123')}
                  className="text-xs bg-slate-100 hover:bg-slate-700 px-3 py-1.5 rounded-lg text-slate-700 cursor-pointer"
                >
                  Teacher
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('admin', 'admin@apex.edu.pk', 'admin123')}
                  className="text-xs bg-slate-100 hover:bg-slate-700 px-3 py-1.5 rounded-lg text-slate-700 cursor-pointer"
                >
                  Head Incharge
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* EXPANDED FOOTER */}
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="bg-[#0044CC] p-2 rounded-xl">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <span className="text-lg font-bold">E-Complex College</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Empowering 1st Year and 2nd Year students with quality Intermediate coaching, weekly assessments, and a real-time digital academic portal.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-800">Quick Links</h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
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

          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-800">Portals & Batches</h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>1st Year Pre-Engineering & Pre-Medical</li>
              <li>2nd Year Pre-Engineering & Pre-Medical</li>
              <li>Student Result & Attendance Portal</li>
              <li>Teacher Marks & Grading Dashboard</li>
              <li>Head Incharge Admin Control</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-800">Campus Info</h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#0044CC] shrink-0 mt-1" />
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
                <Clock className="w-4 h-4 text-sky-400 shrink-0" />
                <span>Mon â€“ Sat: 2:00 PM â€“ 9:00 PM</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
            <p>Â© 2026 E-Complex College. All rights reserved.</p>
            <p>Digital Academic Management System â€¢ 1st & 2nd Year</p>
          </div>
        </div>
      </footer>
    </div>
  );
}





