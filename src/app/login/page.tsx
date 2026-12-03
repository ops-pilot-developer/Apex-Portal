'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  ShieldCheck,
  GraduationCap,
  Users,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  Search,
  CalendarCheck,
  FileText,
  CreditCard,
  Printer,
  UserCheck,
} from 'lucide-react';

interface DemoAccount {
  label: string;
  role: 'student' | 'teacher' | 'admin';
  email: string;
  password: string;
  hint: string;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    label: '1st Year Student',
    role: 'student',
    email: 'ali101@apex.edu.pk',
    password: '123456',
    hint: 'Roll #101 • Marks, Attendance, Fees & Timetable',
  },
  {
    label: '2nd Year Student',
    role: 'student',
    email: 'ayesha204@apex.edu.pk',
    password: '123456',
    hint: 'Roll #204 • 2nd Year Student Dashboard',
  },
  {
    label: 'Teacher (Faculty)',
    role: 'teacher',
    email: 'teacher@apex.edu.pk',
    password: 'teacher123',
    hint: 'Marks Entry, Attendance & Assignments',
  },
  {
    label: 'Head Incharge (Admin)',
    role: 'admin',
    email: 'admin@apex.edu.pk',
    password: 'admin123',
    hint: 'Users, Fee Challans, Timetable & Inquiries',
  },
];

interface ParentStudentProfile {
  id: string;
  full_name: string;
  email: string;
  roll_no: string | null;
  batch: string | null;
  student_group: string | null;
}

interface ParentMarkItem {
  id: string;
  subject: string;
  monthly_test: number;
  mid_term: number;
  pre_board: number;
}

interface ParentAttItem {
  id: string;
  subject: string;
  date: string;
  status: string;
}

interface ParentFeeItem {
  id: string;
  month: string;
  amount: number;
  status: string;
  paid_date: string | null;
}

interface ParentSummaryData {
  student: ParentStudentProfile;
  marks: ParentMarkItem[];
  attendance: ParentAttItem[];
  fees: ParentFeeItem[];
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'portal' | 'parent'>('portal');

  const [selectedRole, setSelectedRole] = useState<'student' | 'teacher' | 'admin'>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Parent Quick-Check State
  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [summary, setSummary] = useState<ParentSummaryData | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('apex_user');
    if (!saved) return;

    try {
      const parsed = JSON.parse(saved);
      if (parsed?.role === 'admin') {
        router.push('/admin');
      } else if (parsed?.role === 'teacher') {
        router.push('/teacher');
      } else if (parsed?.role === 'student') {
        router.push('/student');
      }
    } catch {
      localStorage.removeItem('apex_user');
    }
  }, [router]);

  const handleQuickFill = (acc: DemoAccount) => {
    setMode('portal');
    setSelectedRole(acc.role);
    setEmail(acc.email);
    setPassword(acc.password);
    setErrorMsg('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const cleanEmail = email.trim().toLowerCase();
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', cleanEmail)
        .maybeSingle();

      if (error || !data) {
        setErrorMsg('Invalid email or password. Please check your credentials.');
        setLoading(false);
        return;
      }

      if (data.password !== password) {
        setErrorMsg('Incorrect password. Please try again.');
        setLoading(false);
        return;
      }

      if (data.role !== selectedRole) {
        setErrorMsg(
          `This account belongs to the "${data.role.toUpperCase()}" portal. Please switch the role tab above or use Quick Fill.`
        );
        setLoading(false);
        return;
      }

      localStorage.setItem('apex_user', JSON.stringify(data));

      if (data.role === 'admin') {
        router.push('/admin');
      } else if (data.role === 'teacher') {
        router.push('/teacher');
      } else {
        router.push('/student');
      }
    } catch {
      setErrorMsg('Unable to sign in right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleParentLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = lookupQuery.trim();
    if (!q) {
      setLookupError('Please enter Student Roll Number (e.g. 101 or 204) or Full Name.');
      return;
    }

    setLookupError('');
    setSummary(null);
    setLookupLoading(true);

    try {
      const { data: students, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, roll_no, batch, student_group')
        .eq('role', 'student');

      if (error || !students || students.length === 0) {
        setLookupError('No student records found.');
        setLookupLoading(false);
        return;
      }

      const qLower = q.toLowerCase();
      const matched =
        students.find((s) => (s.roll_no || '').toLowerCase() === qLower) ||
        students.find((s) => (s.full_name || '').toLowerCase().includes(qLower));

      if (!matched) {
        setLookupError(`No student matched "${q}". Try Roll #101, Roll #204, or a registered student name.`);
        setLookupLoading(false);
        return;
      }

      const [marksRes, attRes, feeRes] = await Promise.all([
        supabase.from('marks').select('*').eq('student_id', matched.id),
        supabase.from('attendance').select('*').eq('student_id', matched.id).order('date', { ascending: false }),
        supabase.from('fees').select('*').eq('student_id', matched.id).order('id', { ascending: false }),
      ]);

      setSummary({
        student: matched as ParentStudentProfile,
        marks: (marksRes.data || []) as ParentMarkItem[],
        attendance: (attRes.data || []) as ParentAttItem[],
        fees: (feeRes.data || []) as ParentFeeItem[],
      });
    } catch {
      setLookupError('Could not load student summary. Please try again.');
    } finally {
      setLookupLoading(false);
    }
  };

  const totalObtained = summary
    ? summary.marks.reduce(
        (sum, m) => sum + (m.monthly_test || 0) + (m.mid_term || 0) + (m.pre_board || 0),
        0
      )
    : 0;
  const totalMax = summary ? summary.marks.length * 185 : 0;
  const overallPct = totalMax > 0 ? ((totalObtained / totalMax) * 100).toFixed(1) : '0.0';

  const presentCount = summary
    ? summary.attendance.filter((a) => a.status === 'Present').length
    : 0;
  const attPct =
    summary && summary.attendance.length > 0
      ? ((presentCount / summary.attendance.length) * 100).toFixed(1)
      : '0.0';

  const pendingFeeSum = summary
    ? summary.fees.filter((f) => f.status === 'Pending').reduce((s, f) => s + (f.amount || 0), 0)
    : 0;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Brand Bar */}
      <header className="bg-white border-b border-slate-200 print:hidden">
        <div className="h-1 w-full bg-gradient-to-r from-[#0B1F4A] via-[#0044CC] to-[#F26522]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <img
              src="/logo.jpg"
              alt="E-Complex College Logo"
              className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
            />
            <div>
              <span className="block text-base sm:text-lg font-extrabold text-[#0B1F4A] leading-tight">
                E-Complex College
              </span>
              <span className="block text-[11px] font-semibold text-[#0044CC]">
                Digital Academic Portal
              </span>
            </div>
          </Link>

          <Link
            href="/"
            className="text-xs sm:text-sm font-semibold text-slate-700 hover:text-[#0044CC] px-3 py-2 rounded-xl hover:bg-slate-100 transition"
          >
            &larr; Back to Home
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10">
        {/* Top Mode Switcher: Portal Login vs Parent Quick-Check */}
        <div className="max-w-md mx-auto mb-6 bg-white border border-slate-200 rounded-2xl p-1.5 grid grid-cols-2 gap-1.5 shadow-sm print:hidden">
          <button
            type="button"
            onClick={() => setMode('portal')}
            className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
              mode === 'portal'
                ? 'bg-[#0044CC] text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>Portal Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('parent')}
            className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
              mode === 'parent'
                ? 'bg-[#F26522] text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Parent Quick-Check</span>
          </button>
        </div>

        {mode === 'portal' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Login Form Card */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
              <div className="mb-6">
                <span className="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#0044CC]/10 text-[#0044CC] mb-2">
                  Role-Based Access
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F4A]">
                  Portal Sign In
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  Select your role and sign in to access your E-Complex College workspace.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 p-1.5 rounded-xl bg-slate-100 border border-slate-200 mb-6">
                {(
                  [
                    { id: 'student', label: 'Student', icon: GraduationCap },
                    { id: 'teacher', label: 'Teacher', icon: Users },
                    { id: 'admin', label: 'Head Incharge', icon: ShieldCheck },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = selectedRole === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setSelectedRole(tab.id);
                        setErrorMsg('');
                      }}
                      className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer ${
                        active
                          ? 'bg-[#0044CC] text-white shadow-sm'
                          : 'text-slate-700 hover:text-[#0B1F4A] hover:bg-white/70'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {errorMsg && (
                <div className="mb-5 flex items-start gap-2.5 rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-700">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@ecomplexcollege.edu.pk"
                      className="w-full bg-[#F8FAFC] text-slate-900 placeholder:text-slate-500 border border-slate-300 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full bg-[#F8FAFC] text-slate-900 placeholder:text-slate-500 border border-slate-300 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#F26522] hover:bg-[#d95516] disabled:opacity-60 text-white font-bold py-3.5 px-5 rounded-xl text-sm flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
                >
                  <span>{loading ? 'Signing In...' : 'Sign In to Portal'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* Right: Quick Fill Demo Accounts */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div>
                <h2 className="text-base font-extrabold text-[#0B1F4A]">
                  Quick Fill Demo Accounts
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Click any demo account below to fill credentials automatically, then click Sign In.
                </p>
              </div>

              <div className="space-y-2.5">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => handleQuickFill(acc)}
                    className="w-full text-left p-3.5 rounded-xl bg-slate-50 hover:bg-blue-50/70 border border-slate-200 hover:border-[#0044CC] transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#0B1F4A] group-hover:text-[#0044CC]">
                        {acc.label}
                      </span>
                      <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                        {acc.role}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{acc.hint}</p>
                    <p className="text-[11px] font-mono text-slate-500 mt-1">
                      {acc.email} / {acc.password}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* PARENT QUICK-CHECK SINGLE-VIEW SUMMARY */
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4 print:hidden">
              <div>
                <span className="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#F26522]/15 text-[#F26522] mb-2">
                  Parent One-View Summary
                </span>
                <h1 className="text-2xl font-extrabold text-[#0B1F4A]">
                  Check Student Attendance, Marks &amp; Fee Dues
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  Enter the student&apos;s Roll Number (e.g. <strong className="text-[#0B1F4A]">101</strong> or <strong className="text-[#0B1F4A]">204</strong>) or Full Name for an instant parent status sheet.
                </p>
              </div>

              <form onSubmit={handleParentLookup} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={lookupQuery}
                    onChange={(e) => setLookupQuery(e.target.value)}
                    placeholder="Enter Roll # (e.g. 101) or Student Name..."
                    className="w-full bg-[#F8FAFC] text-slate-900 placeholder:text-slate-500 border border-slate-300 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={lookupLoading}
                  className="bg-[#0044CC] hover:bg-[#0B1F4A] disabled:opacity-60 text-white font-bold px-6 py-3 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer transition shrink-0"
                >
                  <Search className="w-4 h-4" />
                  <span>{lookupLoading ? 'Checking...' : 'View Summary'}</span>
                </button>
              </form>

              {lookupError && (
                <div className="flex items-start gap-2.5 rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-700">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                  <span>{lookupError}</span>
                </div>
              )}
            </div>

            {summary && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
                  <div>
                    <p className="text-xs font-bold uppercase text-[#0044CC]">
                      E-Complex College • Parent Progress &amp; Fee Sheet
                    </p>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#0B1F4A] mt-0.5">
                      {summary.student.full_name}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                      Roll #{summary.student.roll_no || 'N/A'} • {summary.student.batch || '1st Year'} • {summary.student.student_group || 'General'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="bg-[#F26522] hover:bg-[#d95516] text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition print:hidden"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print / Save PDF</span>
                  </button>
                </div>

                {/* 3 Core Parent Metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#0044CC]">
                      <CalendarCheck className="w-4 h-4" />
                      <span>Attendance</span>
                    </div>
                    <p className="text-2xl font-extrabold text-[#0B1F4A] mt-1">{attPct}%</p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {presentCount} Present of {summary.attendance.length} classes
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#0B1F4A]">
                      <FileText className="w-4 h-4 text-[#0044CC]" />
                      <span>Exam Marks</span>
                    </div>
                    <p className="text-2xl font-extrabold text-[#0044CC] mt-1">{overallPct}%</p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {totalObtained} / {totalMax || 0} marks ({summary.marks.length} subjects)
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-orange-50/70 border border-orange-200">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#F26522]">
                      <CreditCard className="w-4 h-4" />
                      <span>Pending Fee Dues</span>
                    </div>
                    <p className="text-2xl font-extrabold text-[#F26522] mt-1">
                      Rs. {pendingFeeSum.toLocaleString()}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {summary.fees.filter((f) => f.status === 'Pending').length} unpaid challan(s)
                    </p>
                  </div>
                </div>

                {/* Marks & Fee Tables Side-by-Side */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-2.5">
                    <h3 className="text-sm font-extrabold text-[#0B1F4A]">Subject-Wise Marks (Total 185)</h3>
                    {summary.marks.length === 0 ? (
                      <p className="text-xs text-slate-500 p-4 bg-slate-50 rounded-xl border border-slate-200">
                        No exam marks recorded yet.
                      </p>
                    ) : (
                      <div className="border border-slate-200 rounded-xl overflow-hidden">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase">
                              <th className="py-2.5 px-3 font-bold">Subject</th>
                              <th className="py-2.5 px-3 font-bold">M(35)</th>
                              <th className="py-2.5 px-3 font-bold">Mid(50)</th>
                              <th className="py-2.5 px-3 font-bold">PB(100)</th>
                              <th className="py-2.5 px-3 font-bold">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {summary.marks.map((m) => {
                              const t = (m.monthly_test || 0) + (m.mid_term || 0) + (m.pre_board || 0);
                              return (
                                <tr key={m.id}>
                                  <td className="py-2 px-3 font-bold text-[#0B1F4A]">{m.subject}</td>
                                  <td className="py-2 px-3">{m.monthly_test ?? 0}</td>
                                  <td className="py-2 px-3">{m.mid_term ?? 0}</td>
                                  <td className="py-2 px-3">{m.pre_board ?? 0}</td>
                                  <td className="py-2 px-3 font-extrabold text-[#0044CC]">{t}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="text-sm font-extrabold text-[#0B1F4A]">Fee Challan Ledger</h3>
                    {summary.fees.length === 0 ? (
                      <p className="text-xs text-slate-500 p-4 bg-slate-50 rounded-xl border border-slate-200">
                        No fee challans generated yet.
                      </p>
                    ) : (
                      <div className="border border-slate-200 rounded-xl overflow-hidden">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase">
                              <th className="py-2.5 px-3 font-bold">Month</th>
                              <th className="py-2.5 px-3 font-bold">Amount</th>
                              <th className="py-2.5 px-3 font-bold">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {summary.fees.map((f) => (
                              <tr key={f.id}>
                                <td className="py-2 px-3 font-semibold text-[#0B1F4A]">{f.month}</td>
                                <td className="py-2 px-3 font-bold">Rs. {(f.amount || 0).toLocaleString()}</td>
                                <td className="py-2 px-3">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                      f.status === 'Paid'
                                        ? 'bg-blue-50 text-[#0044CC] border border-blue-200'
                                        : 'bg-orange-50 text-[#F26522] border border-orange-200'
                                    }`}
                                  >
                                    {f.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}