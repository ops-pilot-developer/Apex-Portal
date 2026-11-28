'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  LogOut,
  FileText,
  CalendarCheck,
  BookOpen,
  CreditCard,
  Clock,
  Printer,
  Megaphone,
  CheckCircle2,
} from 'lucide-react';

interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  role: string;
  roll_no: string | null;
  batch: string | null;
  student_group: string | null;
}

interface MarkRow {
  id: string;
  subject: string;
  monthly_test: number;
  mid_term: number;
  pre_board: number;
}

interface AttendanceRow {
  id: string;
  subject: string;
  date: string;
  status: string;
}

interface AssignmentRow {
  id: string;
  title: string;
  subject: string;
  batch: string;
  due_date: string;
  instructions: string;
}

interface SubmissionRow {
  id: string;
  assignment_id: string;
  answer_text: string;
  grade: string;
}

interface FeeRow {
  id: string;
  month: string;
  amount: number;
  status: string;
  paid_date: string | null;
}

interface TimetableRow {
  id: string;
  day: string;
  time_slot: string;
  subject: string;
  teacher_name: string;
  room: string;
}

interface AnnouncementRow {
  id: string;
  title: string;
  message: string;
  created_at: string;
}

export default function StudentPortalPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'reports' | 'attendance' | 'assignments' | 'fees' | 'timetable'>('reports');
  const [loading, setLoading] = useState(true);

  const [marks, setMarks] = useState<MarkRow[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRow[]>([]);
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [fees, setFees] = useState<FeeRow[]>([]);
  const [timetable, setTimetable] = useState<TimetableRow[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRow[]>([]);

  const [answerMap, setAnswerMap] = useState<{ [assignmentId: string]: string }>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [toast, setToast] = useState('');

  const showNotice = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  useEffect(() => {
    const saved = localStorage.getItem('apex_user');
    if (!saved) {
      router.push('/login');
      return;
    }

    try {
      const parsed: UserProfile = JSON.parse(saved);
      if (parsed.role !== 'student') {
        router.push('/login');
        return;
      }

      setUser(parsed);
      loadStudentData(parsed);
    } catch {
      router.push('/login');
    }
  }, [router]);

  const loadStudentData = async (student: UserProfile) => {
    setLoading(true);
    try {
      const [marksRes, attRes, assignRes, subRes, feeRes, timeRes, annRes] = await Promise.all([
        supabase.from('marks').select('*').eq('student_id', student.id),
        supabase.from('attendance').select('*').eq('student_id', student.id).order('date', { ascending: false }),
        supabase.from('assignments').select('*').eq('batch', student.batch || '1st Year').order('due_date', { ascending: true }),
        supabase.from('submissions').select('*').eq('student_id', student.id),
        supabase.from('fees').select('*').eq('student_id', student.id).order('id', { ascending: false }),
        supabase.from('timetable').select('*').eq('batch', student.batch || '1st Year'),
        supabase.from('announcements').select('*').order('created_at', { ascending: false }).limit(5),
      ]);

      setMarks(marksRes.data || []);
      setAttendance(attRes.data || []);
      setAssignments(assignRes.data || []);
      setSubmissions(subRes.data || []);
      setFees(feeRes.data || []);
      setTimetable(timeRes.data || []);
      setAnnouncements(annRes.data || []);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignmentSubmit = async (assignmentId: string) => {
    if (!user) return;
    const text = (answerMap[assignmentId] || '').trim();
    if (!text) {
      showNotice('Please write your answer or submission link first.');
      return;
    }

    setSubmittingId(assignmentId);
    const { error } = await supabase.from('submissions').upsert(
      {
        assignment_id: assignmentId,
        student_id: user.id,
        answer_text: text,
        grade: 'Submitted',
      },
      { onConflict: 'assignment_id,student_id' }
    );
    setSubmittingId(null);

    if (error) {
      showNotice('Could not submit assignment. Try again.');
    } else {
      showNotice('Assignment submitted successfully!');
      const { data } = await supabase.from('submissions').select('*').eq('student_id', user.id);
      setSubmissions(data || []);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('apex_user');
    router.push('/login');
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-[#0B1F4A]">
        <div className="flex items-center gap-3 bg-white border border-slate-200 px-5 py-3.5 rounded-2xl shadow-sm">
          <span className="w-3 h-3 rounded-full bg-[#0044CC] animate-ping" />
          <span className="text-sm font-semibold">Loading Student Portal...</span>
        </div>
      </div>
    );
  }

  const totalObtained = marks.reduce(
    (sum, m) => sum + (m.monthly_test || 0) + (m.mid_term || 0) + (m.pre_board || 0),
    0
  );
  const totalMax = marks.length * 185;
  const percentage = totalMax > 0 ? ((totalObtained / totalMax) * 100).toFixed(1) : '0.0';

  const presentCount = attendance.filter((a) => a.status === 'Present').length;
  const attendancePct =
    attendance.length > 0 ? ((presentCount / attendance.length) * 100).toFixed(1) : '0.0';

  const pendingFeesTotal = fees
    .filter((f) => f.status === 'Pending')
    .reduce((sum, f) => sum + (f.amount || 0), 0);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#0044CC] px-4 py-3 text-sm font-semibold text-white shadow-lg">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 print:hidden">
        <div className="h-1 w-full bg-gradient-to-r from-[#0B1F4A] via-[#0044CC] to-[#F26522]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <img
              src="/logo.jpg"
              alt="E-Complex College Logo"
              className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold text-[#0B1F4A]">
                  Student Portal
                </h1>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#0044CC]/10 text-[#0044CC]">
                  E-Complex College
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {user.full_name} • Roll #{user.roll_no || 'N/A'} • {user.batch || '1st Year'} ({user.student_group || 'General'})
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="bg-white hover:bg-red-50 text-slate-700 hover:text-red-600 border border-slate-300 hover:border-red-200 px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Announcements Banner */}
        {announcements.length > 0 && (
          <div className="bg-white border border-slate-200 border-l-4 border-l-[#F26522] rounded-2xl p-4 sm:p-5 shadow-sm space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F26522]">
              <Megaphone className="w-4 h-4" />
              <span>Latest Campus Notices</span>
            </div>
            <div className="space-y-1.5">
              {announcements.map((a) => (
                <p key={a.id} className="text-sm text-slate-700">
                  <strong className="font-bold text-[#0B1F4A]">{a.title}:</strong> {a.message}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <p className="text-xs font-bold uppercase text-slate-500">Overall Percentage</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#0044CC] mt-1">{percentage}%</p>
            <p className="text-xs text-slate-600 mt-1">
              {totalObtained} / {totalMax || 0} marks
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <p className="text-xs font-bold uppercase text-slate-500">Attendance Rate</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#0B1F4A] mt-1">{attendancePct}%</p>
            <p className="text-xs text-slate-600 mt-1">
              {presentCount} Present out of {attendance.length} classes
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <p className="text-xs font-bold uppercase text-slate-500">Assignments</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#0044CC] mt-1">
              {submissions.length} / {assignments.length}
            </p>
            <p className="text-xs text-slate-600 mt-1">
              {submissions.length} submitted by you
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <p className="text-xs font-bold uppercase text-slate-500">Pending Fee Dues</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#F26522] mt-1">
              Rs. {pendingFeesTotal.toLocaleString()}
            </p>
            <p className="text-xs text-slate-600 mt-1">
              {fees.filter((f) => f.status === 'Pending').length} unpaid challan(s)
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white border border-slate-200 rounded-2xl p-2 flex flex-wrap gap-2 shadow-sm print:hidden">
          {[
            { id: 'reports', label: 'Marks & Progress Report', icon: FileText },
            { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
            { id: 'assignments', label: 'Assignments', icon: BookOpen },
            { id: 'fees', label: 'Fee Status', icon: CreditCard },
            { id: 'timetable', label: 'Timetable', icon: Clock },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  isActive
                    ? 'bg-[#0044CC] text-white shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-[#0B1F4A]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: MARKS & PROGRESS REPORT */}
        {activeTab === 'reports' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#0B1F4A]">Marks &amp; Progress Report</h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  Student: {user.full_name} • Batch: {user.batch || '1st Year'} • Group: {user.student_group || 'N/A'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="bg-[#F26522] hover:bg-[#d95516] text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 print:hidden cursor-pointer transition"
              >
                <Printer className="w-4 h-4" />
                <span>Print Report</span>
              </button>
            </div>

            {marks.length === 0 ? (
              <p className="text-sm text-slate-600 py-6 text-center">
                No exam marks have been uploaded for your account yet. Once your teacher enters marks, they will appear here automatically.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 text-xs uppercase">
                      <th className="py-3 px-4 font-bold">Subject</th>
                      <th className="py-3 px-4 font-bold">Monthly Test (35)</th>
                      <th className="py-3 px-4 font-bold">Mid-Term (50)</th>
                      <th className="py-3 px-4 font-bold">Pre-Board (100)</th>
                      <th className="py-3 px-4 font-bold">Total (185)</th>
                      <th className="py-3 px-4 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm text-slate-800">
                    {marks.map((row) => {
                      const subTotal = (row.monthly_test || 0) + (row.mid_term || 0) + (row.pre_board || 0);
                      const passed = subTotal >= 62;
                      return (
                        <tr key={row.id} className="hover:bg-slate-50/80">
                          <td className="py-3 px-4 font-semibold text-[#0B1F4A]">{row.subject}</td>
                          <td className="py-3 px-4">{row.monthly_test ?? 0}</td>
                          <td className="py-3 px-4">{row.mid_term ?? 0}</td>
                          <td className="py-3 px-4">{row.pre_board ?? 0}</td>
                          <td className="py-3 px-4 font-bold text-[#0044CC]">{subTotal}</td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                passed
                                  ? 'bg-blue-50 text-[#0044CC] border border-blue-200'
                                  : 'bg-orange-50 text-[#F26522] border border-orange-200'
                              }`}
                            >
                              {passed ? 'Satisfactory' : 'Needs Improvement'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ATTENDANCE */}
        {activeTab === 'attendance' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="border-b border-slate-200 pb-3">
              <h2 className="text-lg font-extrabold text-[#0B1F4A]">Attendance Record</h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Overall Attendance: <strong className="text-[#0044CC]">{attendancePct}%</strong> ({presentCount}/{attendance.length} Present)
              </p>
            </div>

            {attendance.length === 0 ? (
              <p className="text-sm text-slate-600 py-6 text-center">
                No attendance records found for your account yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 text-xs uppercase">
                      <th className="py-3 px-4 font-bold">Date</th>
                      <th className="py-3 px-4 font-bold">Subject</th>
                      <th className="py-3 px-4 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm text-slate-800">
                    {attendance.map((att) => (
                      <tr key={att.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4 font-medium text-slate-700">{att.date}</td>
                        <td className="py-3 px-4 font-semibold text-[#0B1F4A]">{att.subject}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                              att.status === 'Present'
                                ? 'bg-blue-50 text-[#0044CC] border border-blue-200'
                                : 'bg-orange-50 text-[#F26522] border border-orange-200'
                            }`}
                          >
                            {att.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: ASSIGNMENTS */}
        {activeTab === 'assignments' && (
          <div className="space-y-4">
            {assignments.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-sm text-slate-600 shadow-sm">
                No assignments posted for {user.batch || '1st Year'} yet.
              </div>
            ) : (
              assignments.map((item) => {
                const existingSub = submissions.find((s) => s.assignment_id === item.id);
                return (
                  <div
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className="inline-block text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#0044CC]/10 text-[#0044CC]">
                          {item.subject}
                        </span>
                        <h3 className="text-base sm:text-lg font-extrabold text-[#0B1F4A]">
                          {item.title}
                        </h3>
                      </div>
                      <span className="text-xs font-semibold px-3 py-1 rounded-lg bg-orange-50 text-[#F26522] border border-orange-200">
                        Due: {item.due_date}
                      </span>
                    </div>

                    {item.instructions && (
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {item.instructions}
                      </p>
                    )}

                    {existingSub ? (
                      <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 space-y-1.5">
                        <p className="text-xs font-bold text-[#0044CC]">
                          Submitted • Status/Grade: {existingSub.grade}
                        </p>
                        <p className="text-sm text-slate-800 whitespace-pre-wrap">
                          {existingSub.answer_text}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <textarea
                          rows={3}
                          value={answerMap[item.id] || ''}
                          onChange={(e) =>
                            setAnswerMap((prev) => ({ ...prev, [item.id]: e.target.value }))
                          }
                          placeholder="Write your solution or paste Google Drive / document link..."
                          className="w-full bg-[#F8FAFC] text-slate-900 placeholder:text-slate-500 border border-slate-300 rounded-xl p-3 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                        />
                        <button
                          type="button"
                          onClick={() => handleAssignmentSubmit(item.id)}
                          disabled={submittingId === item.id}
                          className="bg-[#0044CC] hover:bg-[#0B1F4A] disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition"
                        >
                          {submittingId === item.id ? 'Submitting...' : 'Submit Assignment'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 4: FEE STATUS */}
        {activeTab === 'fees' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="border-b border-slate-200 pb-3">
              <h2 className="text-lg font-extrabold text-[#0B1F4A]">Fee Challans &amp; Status</h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Pending Balance: <strong className="text-[#F26522]">Rs. {pendingFeesTotal.toLocaleString()}</strong>
              </p>
            </div>

            {fees.length === 0 ? (
              <p className="text-sm text-slate-600 py-6 text-center">
                No fee challans generated for your account yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 text-xs uppercase">
                      <th className="py-3 px-4 font-bold">Month</th>
                      <th className="py-3 px-4 font-bold">Amount</th>
                      <th className="py-3 px-4 font-bold">Status</th>
                      <th className="py-3 px-4 font-bold">Paid Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm text-slate-800">
                    {fees.map((f) => (
                      <tr key={f.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4 font-semibold text-[#0B1F4A]">{f.month}</td>
                        <td className="py-3 px-4 font-bold text-slate-900">Rs. {(f.amount || 0).toLocaleString()}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                              f.status === 'Paid'
                                ? 'bg-blue-50 text-[#0044CC] border border-blue-200'
                                : 'bg-orange-50 text-[#F26522] border border-orange-200'
                            }`}
                          >
                            {f.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-600">{f.paid_date || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: TIMETABLE */}
        {activeTab === 'timetable' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="border-b border-slate-200 pb-3">
              <h2 className="text-lg font-extrabold text-[#0B1F4A]">Class Timetable</h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Batch: <strong className="text-[#0044CC]">{user.batch || '1st Year'}</strong>
              </p>
            </div>

            {timetable.length === 0 ? (
              <p className="text-sm text-slate-600 py-6 text-center">
                No timetable slots available for {user.batch || '1st Year'} yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 text-xs uppercase">
                      <th className="py-3 px-4 font-bold">Day</th>
                      <th className="py-3 px-4 font-bold">Time</th>
                      <th className="py-3 px-4 font-bold">Subject</th>
                      <th className="py-3 px-4 font-bold">Teacher</th>
                      <th className="py-3 px-4 font-bold">Room</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm text-slate-800">
                    {timetable.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4 font-semibold text-[#0B1F4A]">{t.day}</td>
                        <td className="py-3 px-4 text-slate-700">{t.time_slot}</td>
                        <td className="py-3 px-4 font-semibold text-[#0044CC]">{t.subject}</td>
                        <td className="py-3 px-4 text-slate-700">{t.teacher_name}</td>
                        <td className="py-3 px-4 text-slate-700">{t.room}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}