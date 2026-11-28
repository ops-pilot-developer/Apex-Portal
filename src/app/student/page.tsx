'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  GraduationCap,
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
      router.push('/');
      return;
    }

    const parsed: UserProfile = JSON.parse(saved);
    if (parsed.role !== 'student') {
      router.push('/');
      return;
    }

    setUser(parsed);
    loadStudentData(parsed);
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
    router.push('/');
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-white flex items-center justify-center">
        <p className="text-slate-600 animate-pulse">Loading Student Portal...</p>
      </div>
    );
  }

  // Calculations for Marks & Attendance
  const totalObtained = marks.reduce(
    (sum, m) => sum + (m.monthly_test || 0) + (m.mid_term || 0) + (m.pre_board || 0),
    0
  );
  const totalMax = marks.length * 185; // 35 + 50 + 100 per subject example
  const percentage = totalMax > 0 ? ((totalObtained / totalMax) * 100).toFixed(1) : '0.0';

  const presentCount = attendance.filter((a) => a.status === 'Present').length;
  const attendancePct =
    attendance.length > 0 ? ((presentCount / attendance.length) * 100).toFixed(1) : '0.0';

  const pendingFeesTotal = fees
    .filter((f) => f.status === 'Pending')
    .reduce((sum, f) => sum + f.amount, 0);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-white">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0044CC] text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 print:hidden">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-[#0044CC] p-2.5 rounded-xl">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold">Student Portal</h1>
              <p className="text-xs text-slate-600">
                {user.full_name} â€¢ Roll #{user.roll_no || 'N/A'} â€¢ {user.batch} ({user.student_group || 'General'})
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="bg-slate-100 hover:bg-red-600/20 hover:text-red-400 border border-slate-300 px-4 py-2 rounded-xl text-sm flex items-center gap-2 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Announcements Banner */}
        {announcements.length > 0 && (
          <div className="bg-blue-950/40 border border-blue-200 rounded-2xl p-4 print:hidden">
            <div className="flex items-center gap-2 text-[#0044CC] font-semibold text-sm mb-2">
              <Megaphone className="w-4 h-4" />
              <span>Latest Campus Notices</span>
            </div>
            <div className="space-y-1.5">
              {announcements.map((a) => (
                <p key={a.id} className="text-sm text-slate-700">
                  <strong className="text-white">{a.title}:</strong> {a.message}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <p className="text-xs text-slate-600">Overall Score</p>
            <p className="text-3xl font-extrabold text-[#0044CC] mt-1">{percentage}%</p>
            <p className="text-xs text-slate-500 mt-1">
              {totalObtained} / {totalMax || 0} marks
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <p className="text-xs text-slate-600">Attendance Rate</p>
            <p className="text-3xl font-extrabold text-[#0044CC] mt-1">{attendancePct}%</p>
            <p className="text-xs text-slate-500 mt-1">
              {presentCount} Present out of {attendance.length} classes
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <p className="text-xs text-slate-600">Active Assignments</p>
            <p className="text-3xl font-extrabold text-[#F26522] mt-1">{assignments.length}</p>
            <p className="text-xs text-slate-500 mt-1">
              {submissions.length} submitted by you
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <p className="text-xs text-slate-600">Pending Fee Balance</p>
            <p className="text-3xl font-extrabold text-rose-400 mt-1">Rs. {pendingFeesTotal.toLocaleString()}</p>
            <p className="text-xs text-slate-500 mt-1">Check Fee Challans tab</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200 print:hidden">
          {[
            { id: 'reports', label: 'Marks & Progress Report', icon: FileText },
            { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
            { id: 'assignments', label: 'Assignments', icon: BookOpen },
            { id: 'fees', label: 'Fee Status', icon: CreditCard },
            { id: 'timetable', label: 'Timetable', icon: Clock },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#0044CC] text-white'
                    : 'text-slate-600 hover:text-white hover:bg-slate-100'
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
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">Academic Progress Report Card</h2>
                <p className="text-sm text-slate-600">
                  Student: {user.full_name} â€¢ Batch: {user.batch} â€¢ Group: {user.student_group || 'N/A'}
                </p>
              </div>
              <button
                onClick={() => window.print()}
                className="bg-[#0044CC] hover:bg-[#003399] text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 print:hidden cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Report</span>
              </button>
            </div>

            {marks.length === 0 ? (
              <p className="text-slate-600 text-sm py-6">
                No exam marks have been uploaded for your account yet. Once your teacher enters marks, they will appear here automatically.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-600 text-xs uppercase">
                      <th className="py-3 px-4">Subject</th>
                      <th className="py-3 px-4">Monthly Test (35)</th>
                      <th className="py-3 px-4">Mid-Term (50)</th>
                      <th className="py-3 px-4">Pre-Board (100)</th>
                      <th className="py-3 px-4">Total (185)</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-sm">
                    {marks.map((row) => {
                      const subTotal = (row.monthly_test || 0) + (row.mid_term || 0) + (row.pre_board || 0);
                      const passed = subTotal >= 62;
                      return (
                        <tr key={row.id}>
                          <td className="py-3.5 px-4 font-semibold">{row.subject}</td>
                          <td className="py-3.5 px-4">{row.monthly_test}</td>
                          <td className="py-3.5 px-4">{row.mid_term}</td>
                          <td className="py-3.5 px-4">{row.pre_board}</td>
                          <td className="py-3.5 px-4 font-bold text-[#0044CC]">{subTotal}</td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                passed
                                  ? 'bg-blue-50 text-[#0044CC]'
                                  : 'bg-rose-500/10 text-rose-400'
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
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-bold">Attendance Log</h2>
            {attendance.length === 0 ? (
              <p className="text-slate-600 text-sm py-6">No attendance records found yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-600 text-xs uppercase">
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Subject</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-sm">
                    {attendance.map((att) => (
                      <tr key={att.id}>
                        <td className="py-3 px-4">{att.date}</td>
                        <td className="py-3 px-4 font-medium">{att.subject}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                              att.status === 'Present'
                                ? 'bg-blue-50 text-[#0044CC]'
                                : 'bg-rose-500/10 text-rose-400'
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
            <h2 className="text-xl font-bold">Assignments ({user.batch})</h2>
            {assignments.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 text-slate-600 text-sm">
                No assignments posted for {user.batch} yet.
              </div>
            ) : (
              assignments.map((item) => {
                const existingSub = submissions.find((s) => s.assignment_id === item.id);
                return (
                  <div key={item.id} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs bg-blue-50 text-[#0044CC] px-2.5 py-1 rounded-full font-medium">
                          {item.subject}
                        </span>
                        <h3 className="text-lg font-bold mt-2">{item.title}</h3>
                      </div>
                      <span className="text-xs text-[#F26522] bg-orange-50 px-3 py-1 rounded-full">
                        Due: {item.due_date}
                      </span>
                    </div>

                    {item.instructions && <p className="text-sm text-slate-700">{item.instructions}</p>}

                    {existingSub ? (
                      <div className="bg-blue-950/30 border border-blue-200 rounded-xl p-4 text-sm space-y-1">
                        <p className="text-[#0044CC] font-semibold">
                          Submitted â€¢ Status/Grade: {existingSub.grade}
                        </p>
                        <p className="text-slate-700">{existingSub.answer_text}</p>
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
                          className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:border-blue-500"
                        />
                        <button
                          onClick={() => handleAssignmentSubmit(item.id)}
                          disabled={submittingId === item.id}
                          className="bg-[#0044CC] hover:bg-[#003399] text-white px-4 py-2 rounded-xl text-sm font-medium cursor-pointer"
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
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-bold">Fee Challans & Payment History</h2>
            {fees.length === 0 ? (
              <p className="text-slate-600 text-sm py-6">No fee challans generated yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-600 text-xs uppercase">
                      <th className="py-3 px-4">Month</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Paid Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-sm">
                    {fees.map((f) => (
                      <tr key={f.id}>
                        <td className="py-3 px-4 font-medium">{f.month}</td>
                        <td className="py-3 px-4 font-bold">Rs. {f.amount.toLocaleString()}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                              f.status === 'Paid'
                                ? 'bg-blue-50 text-[#0044CC]'
                                : 'bg-orange-50 text-[#F26522]'
                            }`}
                          >
                            {f.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-600">{f.paid_date || 'â€”'}</td>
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
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-bold">Class Timetable ({user.batch})</h2>
            {timetable.length === 0 ? (
              <p className="text-slate-600 text-sm py-6">Timetable for {user.batch} has not been published yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-600 text-xs uppercase">
                      <th className="py-3 px-4">Day</th>
                      <th className="py-3 px-4">Time</th>
                      <th className="py-3 px-4">Subject</th>
                      <th className="py-3 px-4">Teacher</th>
                      <th className="py-3 px-4">Room</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-sm">
                    {timetable.map((t) => (
                      <tr key={t.id}>
                        <td className="py-3 px-4 font-semibold">{t.day}</td>
                        <td className="py-3 px-4 text-[#0044CC]">{t.time_slot}</td>
                        <td className="py-3 px-4">{t.subject}</td>
                        <td className="py-3 px-4 text-slate-700">{t.teacher_name}</td>
                        <td className="py-3 px-4 text-slate-600">{t.room}</td>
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




