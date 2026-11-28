'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Footer from '@/components/Footer';
import { supabase } from '@/lib/supabase';
import {
  ShieldCheck,
  BookOpen,
  Users,
  ArrowRight,
  Lock,
  Mail,
  Phone,
  MapPin,
  Clock,
  Award,
  CheckCircle2,
  Sparkles,
  Menu,
  X,
  Send,
  Layers,
  TrendingUp,
  Landmark,
  Palette,
} from 'lucide-react';

export default function HomePage() {
  const router = useRouter();

  // Navigation mobile menu state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Login states
  const [role, setRole] = useState<'student' | 'teacher' | 'admin'>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Contact inquiry form states
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactClass, setContactClass] = useState('1st Year (Pre-Engineering)');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSending, setContactSending] = useState(false);
  const [contactError, setContactError] = useState('');
  const [contactSent, setContactSent] = useState(false);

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

      if (data.role === 'student') router.push('/student');
      else if (data.role === 'teacher') router.push('/teacher');
      else if (data.role === 'admin') router.push('/admin');
      else router.push('/student');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown connection error';
      setError(`Connection error: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (
    demoRole: 'student' | 'teacher' | 'admin',
    demoEmail: string,
    demoPass: string
  ) => {
    setRole(demoRole);
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim()) return;

    setContactSending(true);
    setContactError('');

    try {
      const { error: dbError } = await supabase.from('inquiries').insert([
        {
          full_name: contactName.trim(),
          phone: contactPhone.trim(),
          email: '',
          inquiry_type: 'New Admission (2026–27)',
          batch: contactClass,
          message: contactMessage.trim(),
        },
      ]);

      if (dbError) {
        setContactError(`Could not send inquiry: ${dbError.message}`);
        setContactSending(false);
        return;
      }

      setContactSent(true);
      setContactName('');
      setContactPhone('');
      setContactMessage('');
      setTimeout(() => setContactSent(false), 5000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown connection error';
      setContactError(`Connection error: ${msg}`);
    } finally {
      setContactSending(false);
    }
  };

  return (
    <div id="home" className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col scroll-smooth">
      {/* TOP ACCENT STRIPE */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#0044CC] via-[#1D63ED] to-[#F26522]" />

      {/* STICKY NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-slate-200/90 bg-white/95 backdrop-blur-md shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => router.push('/')}
            className="flex items-center gap-3.5 text-left cursor-pointer group"
          >
            <img
              src="/logo.png"
              alt="E-Complex College of Science, Commerce and Arts"
              className="h-12 w-12 rounded-xl object-contain bg-white border border-slate-200 p-1 shadow-xs"
            />
            <div>
              <span className="block text-lg sm:text-xl font-extrabold tracking-tight text-[#0044CC] group-hover:text-[#003399] transition">
                E-Complex College
              </span>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                Science • Commerce • Arts
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            <button
              type="button"
              onClick={() => router.push('/')}
              className="text-sm font-semibold text-[#0044CC] cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => router.push('/about')}
              className="text-sm font-medium text-slate-700 hover:text-[#0044CC] transition cursor-pointer"
            >
              About College
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('programs')}
              className="text-sm font-medium text-slate-700 hover:text-[#0044CC] transition cursor-pointer"
            >
              Faculties
            </button>
            <button
              type="button"
              onClick={() => router.push('/contact')}
              className="text-sm font-medium text-slate-700 hover:text-[#0044CC] transition cursor-pointer"
            >
              Admissions & Contact
            </button>
          </nav>

          {/* Desktop Login Button */}
          <div className="hidden md:flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push('/login')}
              className="bg-[#0044CC] hover:bg-[#003399] text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-md shadow-[#0044CC]/20 flex items-center gap-2 transition cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>Portal Login</span>
            </button>
          </div>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-800"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-6 py-4 space-y-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                router.push('/');
              }}
              className="block w-full text-left py-2 text-sm font-semibold text-[#0044CC]"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                router.push('/about');
              }}
              className="block w-full text-left py-2 text-sm font-medium text-slate-700 hover:text-[#0044CC]"
            >
              About College
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('programs')}
              className="block w-full text-left py-2 text-sm font-medium text-slate-700 hover:text-[#0044CC]"
            >
              Faculties
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                router.push('/contact');
              }}
              className="block w-full text-left py-2 text-sm font-medium text-slate-700 hover:text-[#0044CC]"
            >
              Admissions & Contact
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                router.push('/login');
              }}
              className="w-full bg-[#0044CC] hover:bg-[#003399] text-white text-sm font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 mt-2"
            >
              <Lock className="w-4 h-4" />
              <span>Portal Login</span>
            </button>
          </div>
        )}
      </header>

      {/* EXPANDED HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#002B80] via-[#0044CC] to-[#001D59] text-white border-b border-blue-950">
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 18% 20%, #F26522 0%, transparent 38%), radial-gradient(circle at 85% 75%, #3B82F6 0%, transparent 45%)',
          }}
        />
        <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-center relative">
          {/* Left Hero Content (7 columns) */}
          <div className="lg:col-span-7 space-y-7">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium text-orange-200 backdrop-blur-xs">
              <Sparkles className="w-4 h-4 text-[#F26522]" />
              <span>Admissions Open • XI & XII Session 2026–27 • Science, Commerce & Arts</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.12] tracking-tight">
              E-Complex College of{' '}
              <span className="text-[#FF8547]">Science, Commerce</span> &amp; Arts
            </h1>

            <p className="text-blue-100 text-base sm:text-lg leading-relaxed max-w-2xl">
              An institution of academic distinction uniting rigorous Intermediate education, seasoned
              faculty, and a real-time digital campus portal where students, teachers, and
              administrators manage results, attendance, assignments, and fees with clarity.
            </p>

            {/* Hero CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className="bg-[#F26522] hover:bg-[#D95312] text-white font-semibold px-6 py-3.5 rounded-xl flex items-center gap-2 shadow-lg shadow-[#F26522]/30 transition cursor-pointer"
              >
                <span>Apply for Admission</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => router.push('/about')}
                className="bg-white/10 hover:bg-white/15 border border-white/25 text-white font-semibold px-6 py-3.5 rounded-xl transition cursor-pointer backdrop-blur-xs"
              >
                Explore College Profile
              </button>
            </div>

            {/* Key College Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
              <div className="bg-white/10 backdrop-blur-md border border-white/15 p-4 rounded-2xl">
                <p className="text-2xl sm:text-3xl font-extrabold text-white">98%</p>
                <p className="text-xs text-blue-200 mt-1">Board Result Rate</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md border border-white/15 p-4 rounded-2xl">
                <p className="text-2xl sm:text-3xl font-extrabold text-[#FF935C]">650+</p>
                <p className="text-xs text-blue-200 mt-1">Active Scholars</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md border border-white/15 p-4 rounded-2xl">
                <p className="text-2xl sm:text-3xl font-extrabold text-white">5</p>
                <p className="text-xs text-blue-200 mt-1">Academic Tracks</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md border border-white/15 p-4 rounded-2xl">
                <p className="text-2xl sm:text-3xl font-extrabold text-[#FF935C]">24/7</p>
                <p className="text-xs text-blue-200 mt-1">Digital Campus</p>
              </div>
            </div>
          </div>

          {/* Right Portal Login Card (5 columns) */}
          <div
            id="login-box"
            className="lg:col-span-5 bg-white text-slate-900 border border-slate-200 rounded-2xl p-8 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-2xl font-extrabold text-slate-900">Campus Portal Login</h2>
              <span className="text-xs font-semibold bg-orange-50 text-[#F26522] border border-orange-200 px-2.5 py-1 rounded-full">
                Live Portal
              </span>
            </div>
            <p className="text-sm text-slate-500 mb-6">
              Select your role and sign in to your academic workspace
            </p>

            <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1.5 rounded-xl mb-6 border border-slate-200">
              {(['student', 'teacher', 'admin'] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setRole(item)}
                  className={`py-2.5 text-sm font-semibold rounded-lg capitalize transition cursor-pointer ${
                    role === item
                      ? 'bg-[#0044CC] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item === 'admin' ? 'Head Incharge' : item}
                </button>
              ))}
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Institutional Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@ecomplexcollege.edu.pk"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#0044CC] focus:ring-2 focus:ring-[#0044CC]/15"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#0044CC] focus:ring-2 focus:ring-[#0044CC]/15"
                  />
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2.5 rounded-xl">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#0044CC] hover:bg-[#003399] disabled:opacity-50 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 shadow-md shadow-[#0044CC]/20 transition cursor-pointer"
              >
                {loading ? 'Signing in...' : 'Access College Portal'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-200">
              <p className="text-xs font-medium text-slate-500 mb-2.5">
                Quick Fill Demo Accounts:
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo('student', 'ali101@apex.edu.pk', '123456')}
                  className="text-xs bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-lg text-[#0044CC] font-medium cursor-pointer transition"
                >
                  1st Year Scholar
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('student', 'ayesha204@apex.edu.pk', '123456')}
                  className="text-xs bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-lg text-[#0044CC] font-medium cursor-pointer transition"
                >
                  2nd Year Scholar
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('teacher', 'teacher@apex.edu.pk', 'teacher123')}
                  className="text-xs bg-slate-100 hover:bg-slate-200 border border-slate-200 px-3 py-1.5 rounded-lg text-slate-700 font-medium cursor-pointer transition"
                >
                  Faculty
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('admin', 'admin@apex.edu.pk', 'admin123')}
                  className="text-xs bg-orange-50 hover:bg-orange-100 border border-orange-200 px-3 py-1.5 rounded-lg text-[#D95312] font-medium cursor-pointer transition"
                >
                  Head Incharge
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ACADEMIC FACULTIES SECTION */}
      <section id="programs" className="max-w-7xl mx-auto w-full px-6 py-20 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#0044CC] bg-blue-50 border border-blue-200 px-3.5 py-1 rounded-full">
            Intermediate Faculties (XI &amp; XII)
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Science, Commerce &amp; Arts Programs
          </h2>
          <p className="text-slate-600">
            Structured Intermediate curriculum with regular assessments, lab &amp; seminar work,
            and real-time academic tracking across every faculty.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-7 space-y-4 shadow-xs hover:border-[#0044CC] hover:shadow-md transition">
            <div className="bg-blue-50 border border-blue-100 w-12 h-12 rounded-xl flex items-center justify-center">
              <Layers className="w-6 h-6 text-[#0044CC]" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Faculty of Pre-Engineering</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Rigorous preparation in Physics, Chemistry, and Mathematics with analytical problem
              solving and engineering entrance readiness.
            </p>
            <ul className="text-xs text-slate-700 font-medium space-y-2 pt-3 border-t border-slate-100">
              <li>• Weekly Topic &amp; Numerical Evaluations</li>
              <li>• Mid-Term &amp; Pre-Board Examinations</li>
              <li>• Live Marks &amp; Attendance Ledger</li>
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-7 space-y-4 shadow-xs hover:border-[#0044CC] hover:shadow-md transition">
            <div className="bg-blue-50 border border-blue-100 w-12 h-12 rounded-xl flex items-center justify-center">
              <Award className="w-6 h-6 text-[#0044CC]" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Faculty of Pre-Medical</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Comprehensive mastery of Biology, Chemistry, and Physics aligned with board
              standards, laboratory practicals, and medical admission foundations.
            </p>
            <ul className="text-xs text-slate-700 font-medium space-y-2 pt-3 border-t border-slate-100">
              <li>• Specimen, Diagram &amp; Past Paper Drills</li>
              <li>• Practical &amp; Viva Voce Guidance</li>
              <li>• Continuous Progress Monitoring</li>
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-7 space-y-4 shadow-xs hover:border-[#F26522] hover:shadow-md transition">
            <div className="bg-orange-50 border border-orange-100 w-12 h-12 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-[#F26522]" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Computer Science (ICS)</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Modern computing fundamentals, programming logic, Mathematics, and Physics designed for
              future software engineers and technologists.
            </p>
            <ul className="text-xs text-slate-700 font-medium space-y-2 pt-3 border-t border-slate-100">
              <li>• Practical Computing &amp; Lab Assignments</li>
              <li>• Digital Submission &amp; Grading</li>
              <li>• Structured Term Assessments</li>
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-7 space-y-4 shadow-xs hover:border-[#0044CC] hover:shadow-md transition">
            <div className="bg-blue-50 border border-blue-100 w-12 h-12 rounded-xl flex items-center justify-center">
              <Landmark className="w-6 h-6 text-[#0044CC]" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Faculty of Commerce (I.Com)</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Strong grounding in Principles of Accounting, Economics, Business Mathematics, and
              Commerce for finance, banking, and corporate pathways.
            </p>
            <ul className="text-xs text-slate-700 font-medium space-y-2 pt-3 border-t border-slate-100">
              <li>• Ledger, Balance Sheet &amp; Case Practice</li>
              <li>• Regular Test Series &amp; Review</li>
              <li>• Transparent Academic Transcripts</li>
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-7 space-y-4 shadow-xs hover:border-[#F26522] hover:shadow-md transition md:col-span-2 lg:col-span-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-3 max-w-xl">
                <div className="bg-orange-50 border border-orange-100 w-12 h-12 rounded-xl flex items-center justify-center">
                  <Palette className="w-6 h-6 text-[#F26522]" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  Faculty of Arts &amp; Humanities (FA)
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Cultivating critical expression, analytical reasoning, civics, education, and
                  humanities scholarship for public service, law, media, and higher studies.
                </p>
              </div>
              <ul className="text-xs text-slate-700 font-medium space-y-2 sm:border-l sm:border-slate-100 sm:pl-6 shrink-0">
                <li>• Essay, Research &amp; Seminar Work</li>
                <li>• Scheduled Tutorials &amp; Timetables</li>
                <li>• Unified Student Portal Access</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT COLLEGE & PORTAL ROLES SECTION */}
      <section id="about" className="border-y border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#F26522] bg-orange-50 border border-orange-200 px-3.5 py-1 rounded-full">
              About E-Complex College
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
              Academic Heritage Meets Modern Digital Governance
            </h2>
            <p className="text-slate-700 leading-relaxed">
              E-Complex College of Science, Commerce and Arts is dedicated to high academic
              standards, disciplined study habits, and complete transparency. Every lecture, test
              score, attendance log, and fee status is synchronized through our central portal.
            </p>
            <p className="text-slate-600 leading-relaxed">
              Students, faculty members, and college administration operate from clear, role-based
              dashboards so academic progress is visible throughout the entire session—never left
              to guesswork.
            </p>

            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#0044CC] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-slate-900">Qualified Subject Faculty</h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Dedicated educators across Science, Commerce, and Arts.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#0044CC] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-slate-900">Structured Academic Calendar</h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Timetables, tests, and pre-board schedules in one place.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#F26522] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-slate-900">Parent &amp; Scholar Clarity</h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Instant visibility into marks, attendance, and fee records.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#F26522] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-slate-900">Role-Based Portals</h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Tailored views for Students, Teachers, and Head Incharge.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Cards Highlighting the 3 Portals */}
          <div className="space-y-4">
            <div className="bg-[#F8FAFC] border border-slate-200 p-6 rounded-2xl flex items-start gap-4 hover:border-[#0044CC] transition">
              <div className="bg-blue-50 border border-blue-200 p-3 rounded-xl shrink-0">
                <Users className="w-6 h-6 text-[#0044CC]" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-900">Student Portal</h3>
                <p className="text-sm text-slate-600 mt-1">
                  Inspect subject-wise Monthly, Mid-Term, and Pre-Board marks, track attendance,
                  review timetables, and submit assignments online.
                </p>
              </div>
            </div>

            <div className="bg-[#F8FAFC] border border-slate-200 p-6 rounded-2xl flex items-start gap-4 hover:border-[#0044CC] transition">
              <div className="bg-blue-50 border border-blue-200 p-3 rounded-xl shrink-0">
                <BookOpen className="w-6 h-6 text-[#0044CC]" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-900">Teacher Portal</h3>
                <p className="text-sm text-slate-600 mt-1">
                  Record and update marks by batch and subject, mark daily attendance, publish
                  assignments, and evaluate student submissions.
                </p>
              </div>
            </div>

            <div className="bg-[#F8FAFC] border border-slate-200 p-6 rounded-2xl flex items-start gap-4 hover:border-[#F26522] transition">
              <div className="bg-orange-50 border border-orange-200 p-3 rounded-xl shrink-0">
                <ShieldCheck className="w-6 h-6 text-[#F26522]" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-900">Head Incharge Portal</h3>
                <p className="text-sm text-slate-600 mt-1">
                  Centralized administration for 1st Year &amp; 2nd Year admissions, faculty
                  accounts, timetable &amp; announcement oversight, and fee records.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ADMISSIONS & CONTACT US SECTION */}
      <section id="contact" className="max-w-7xl mx-auto w-full px-6 py-20">
        <div className="grid lg:grid-cols-12 gap-10">
          {/* Contact Details (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#0044CC] bg-blue-50 border border-blue-200 px-3.5 py-1 rounded-full">
              Admissions &amp; Contact
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              Connect With E-Complex College
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              For 1st Year and 2nd Year admissions across Science, Commerce, and Arts, fee
              details, or portal assistance, reach out to our college office.
            </p>

            <div className="space-y-3.5 pt-1">
              <div className="bg-white border border-slate-200 p-4 rounded-xl flex items-start gap-3.5 shadow-2xs">
                <MapPin className="w-5 h-5 text-[#0044CC] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-slate-900">College Campus</h4>
                  <p className="text-xs text-slate-600 mt-1">
                    Khyber Road, Hadeed Gulshan, Phase 1 Bin Qasim Town, Karachi,
                  </p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 p-4 rounded-xl flex items-start gap-3.5 shadow-2xs">
                <Phone className="w-5 h-5 text-[#0044CC] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-slate-900">Admissions Desk</h4>
                  <p className="text-xs text-slate-600 mt-1">+92 333 3318633 / 021-34829104</p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 p-4 rounded-xl flex items-start gap-3.5 shadow-2xs">
                <Mail className="w-5 h-5 text-[#F26522] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-slate-900">Official Email</h4>
                  <p className="text-xs text-slate-600 mt-1">admissions@ecomplexcollege.edu.pk</p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 p-4 rounded-xl flex items-start gap-3.5 shadow-2xs">
                <Clock className="w-5 h-5 text-[#0044CC] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-slate-900">Office &amp; College Hours</h4>
                  <p className="text-xs text-slate-600 mt-1">
                    Monday – Saturday: 8:30 AM – 6:00 PM
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Inquiry Form (7 cols) */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
            <h3 className="text-2xl font-extrabold text-slate-900 mb-1">
              Admission &amp; General Inquiry
            </h3>
            <p className="text-sm text-slate-500 mb-6">
              Submit your details below and our admissions office will get in touch with you.
            </p>

            {contactSent && (
              <div className="mb-6 bg-blue-50 border border-blue-200 text-[#0044CC] text-sm font-medium px-4 py-3 rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Thank you! Your inquiry has been recorded. Our admissions team will contact you
                  shortly.
                </span>
              </div>
            )}

            {contactError && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
                {contactError}
              </div>
            )}

            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Student / Parent Name
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#0044CC] focus:ring-2 focus:ring-[#0044CC]/15"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Phone / WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="03XX-XXXXXXX"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#0044CC] focus:ring-2 focus:ring-[#0044CC]/15"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Select Year &amp; Faculty
                </label>
                <select
                  value={contactClass}
                  onChange={(e) => setContactClass(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#0044CC] focus:ring-2 focus:ring-[#0044CC]/15"
                >
                  <option value="1st Year (Pre-Engineering)">
                    1st Year — Pre-Engineering (Science)
                  </option>
                  <option value="1st Year (Pre-Medical)">1st Year — Pre-Medical (Science)</option>
                  <option value="1st Year (Computer Science)">
                    1st Year — Computer Science / ICS (Science)
                  </option>
                  <option value="1st Year (Commerce)">1st Year — Commerce / I.Com</option>
                  <option value="1st Year (Arts)">1st Year — Arts &amp; Humanities / FA</option>
                  <option value="2nd Year (Pre-Engineering)">
                    2nd Year — Pre-Engineering (Science)
                  </option>
                  <option value="2nd Year (Pre-Medical)">2nd Year — Pre-Medical (Science)</option>
                  <option value="2nd Year (Computer Science)">
                    2nd Year — Computer Science / ICS (Science)
                  </option>
                  <option value="2nd Year (Commerce)">2nd Year — Commerce / I.Com</option>
                  <option value="2nd Year (Arts)">2nd Year — Arts &amp; Humanities / FA</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Message / Question (Optional)
                </label>
                <textarea
                  rows={4}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Ask about admission requirements, fee schedule, shifts, or portal access..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#0044CC] focus:ring-2 focus:ring-[#0044CC]/15"
                />
              </div>

              <button
                type="submit"
                disabled={contactSending}
                className="w-full sm:w-auto bg-[#F26522] hover:bg-[#D95312] disabled:opacity-50 text-white font-semibold px-7 py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-md shadow-[#F26522]/25 transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{contactSending ? 'Submitting Inquiry...' : 'Submit Inquiry'}</span>
              </button>
            </form>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}