'use client';

import React, { useEffect, useMemo, useState } from 'react';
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
  BrainCircuit,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Target,
  Sparkles,
  Award,
  X,
  Receipt,
  GraduationCap,
  BarChart3,
  CalendarDays,
  IdCard,
  DoorOpen,
  Send,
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

interface GatePassRecord {
  id: string;
  passType: 'Early Gate-Pass' | 'Full-Day Leave';
  dateLabel: string;
  timeLabel: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  studentName: string;
  rollNo: string;
  batch: string;
}

interface SubjectDiagnostic {
  subject: string;
  monthly: number;
  mid: number;
  preBoard: number;
  subTotal: number;
  pct: number;
  monthlyPct: number;
  midPct: number;
  preBoardPct: number;
  trend: 'improving' | 'declining' | 'stable';
  attendancePct: number | null;
  riskLevel: 'critical' | 'moderate' | 'strong';
  reason: string;
  actionTip: string;
  marksNeededForAOne: number;
}

interface ExamScheduleItem {
  examType: string;
  subject: string;
  dateLabel: string;
  dayLabel: string;
  timeLabel: string;
  roomLabel: string;
}

const DEFAULT_EXAM_SCHEDULE: ExamScheduleItem[] = [
  {
    examType: 'Mid-Term Exam',
    subject: 'Physics',
    dateLabel: '2026-12-14',
    dayLabel: 'Monday',
    timeLabel: '09:00 AM - 11:00 AM',
    roomLabel: 'Hall A',
  },
  {
    examType: 'Mid-Term Exam',
    subject: 'Chemistry',
    dateLabel: '2026-12-15',
    dayLabel: 'Tuesday',
    timeLabel: '09:00 AM - 11:00 AM',
    roomLabel: 'Hall A',
  },
  {
    examType: 'Mid-Term Exam',
    subject: 'Mathematics',
    dateLabel: '2026-12-16',
    dayLabel: 'Wednesday',
    timeLabel: '09:00 AM - 11:00 AM',
    roomLabel: 'Hall B',
  },
  {
    examType: 'Mid-Term Exam',
    subject: 'Biology',
    dateLabel: '2026-12-17',
    dayLabel: 'Thursday',
    timeLabel: '09:00 AM - 11:00 AM',
    roomLabel: 'Hall B',
  },
  {
    examType: 'Mid-Term Exam',
    subject: 'Computer Science',
    dateLabel: '2026-12-18',
    dayLabel: 'Friday',
    timeLabel: '09:00 AM - 11:00 AM',
    roomLabel: 'Lab 02',
  },
  {
    examType: 'Mid-Term Exam',
    subject: 'English',
    dateLabel: '2026-12-19',
    dayLabel: 'Saturday',
    timeLabel: '09:00 AM - 11:00 AM',
    roomLabel: 'Hall A',
  },
];

function parseGatePassAnnouncements(rows: AnnouncementRow[]): GatePassRecord[] {
  const list: GatePassRecord[] = [];
  rows.forEach((row) => {
    if (!row.title || !row.title.startsWith('[GATEPASS]')) return;
    const parts = row.title.split('|');
    const studentId = parts[1] || '';
    const studentName = parts[2] || 'Student';
    const rollNo = parts[3] || 'N/A';
    const batch = parts[4] || '1st Year';
    const passType = parts[5] === 'Full-Day Leave' ? 'Full-Day Leave' : 'Early Gate-Pass';
    const statusRaw = parts[6] || 'Pending';
    const status: 'Pending' | 'Approved' | 'Rejected' =
      statusRaw === 'Approved' || statusRaw === 'Rejected' ? statusRaw : 'Pending';

    const msgLines = (row.message || '').split('\n');
    const dateLine = (msgLines[0] || '').replace('Date:', '').trim();
    const timeLine = (msgLines[1] || '').replace('Time:', '').trim();
    const reasonLine = (msgLines[2] || '').replace('Reason:', '').trim();

    list.push({
      id: row.id,
      passType,
      dateLabel: dateLine || 'Today',
      timeLabel: timeLine || 'As requested',
      reason: reasonLine || row.message,
      status,
      studentName: studentId ? studentName : studentName,
      rollNo,
      batch,
    });
  });
  return list;
}

export default function StudentPortalPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<
    'advisor' | 'reports' | 'datesheet' | 'gatepass' | 'attendance' | 'assignments' | 'fees' | 'timetable'
  >('advisor');
  const [loading, setLoading] = useState(true);

  const [marks, setMarks] = useState<MarkRow[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRow[]>([]);
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [fees, setFees] = useState<FeeRow[]>([]);
  const [timetable, setTimetable] = useState<TimetableRow[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRow[]>([]);

  const [passType, setPassType] = useState<'Early Gate-Pass' | 'Full-Day Leave'>('Early Gate-Pass');
  const [passDate, setPassDate] = useState('2026-12-04');
  const [passTime, setPassTime] = useState('11:30 AM');
  const [passReason, setPassReason] = useState('');
  const [submittingPass, setSubmittingPass] = useState(false);

  const [answerMap, setAnswerMap] = useState<{ [assignmentId: string]: string }>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [toast, setToast] = useState('');

  const [activeDoc, setActiveDoc] = useState<'challan' | 'transcript' | 'rollslip' | 'passslip' | null>(null);
  const [selectedFee, setSelectedFee] = useState<FeeRow | null>(null);
  const [selectedPass, setSelectedPass] = useState<GatePassRecord | null>(null);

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
        supabase.from('announcements').select('*').order('created_at', { ascending: false }).limit(30),
      ]);

      setMarks(marksRes.data || []);
      setAttendance(attRes.data || []);
      setAssignments(assignRes.data || []);
      setSubmissions(subRes.data || []);
      setFees(feeRes.data || []);
      setTimetable(timeRes.data || []);
      let mergedAnn: AnnouncementRow[] = annRes.data || []; try { const locRaw = localStorage.getItem('apex_gatepasses_v1'); const locList: AnnouncementRow[] = locRaw ? JSON.parse(locRaw) : []; const existingIds = new Set(mergedAnn.map((x) => x.id)); mergedAnn = [...locList.filter((x) => !existingIds.has(x.id)), ...mergedAnn]; } catch {} setAnnouncements(mergedAnn);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGatePass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !passReason.trim()) return;

    setSubmittingPass(true);
    const titleTag = `[GATEPASS]|${user.id}|${user.full_name}|${user.roll_no || 'N/A'}|${user.batch || '1st Year'}|${passType}|Pending`;
    const bodyText = `Date: ${passDate}\nTime: ${passTime}\nReason: ${passReason.trim()}`;
    const newId = `gp-${Date.now()}`;

    const localItem: AnnouncementRow = {
      id: newId,
      title: titleTag,
      message: bodyText,
      created_at: new Date().toISOString(),
    };

    try {
      const prevRaw = localStorage.getItem('apex_gatepasses_v1');
      const prevList: AnnouncementRow[] = prevRaw ? JSON.parse(prevRaw) : [];
      localStorage.setItem('apex_gatepasses_v1', JSON.stringify([localItem, ...prevList]));
    } catch {}

    setAnnouncements((prev) => [localItem, ...prev]);

    try {
      const firstTry = await supabase.from('announcements').insert({
        title: titleTag,
        message: bodyText,
        created_by: user.id,
      });
      if (firstTry.error) {
        await supabase.from('announcements').insert({
          title: titleTag,
          message: bodyText,
        });
      }
    } catch {}

    setSubmittingPass(false);
    setPassReason('');
    showNotice(`${passType} request submitted successfully!`);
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

  const openFeeVoucher = (fee: FeeRow) => {
    setSelectedFee(fee);
    setSelectedPass(null);
    setActiveDoc('challan');
  };

  const openOfficialTranscript = () => {
    setSelectedFee(null);
    setSelectedPass(null);
    setActiveDoc('transcript');
  };

  const openRollNumberSlip = () => {
    setSelectedFee(null);
    setSelectedPass(null);
    setActiveDoc('rollslip');
  };

  const openApprovedPassSlip = (rec: GatePassRecord) => {
    setSelectedFee(null);
    setSelectedPass(rec);
    setActiveDoc('passslip');
  };

  const triggerPdfPrint = () => {
    window.print();
  };

  const myGatePasses = useMemo(() => {
    if (!user) return [];
    return parseGatePassAnnouncements(announcements).filter((item) => {
      const rawRow = announcements.find((r) => r.id === item.id);
      return rawRow?.title?.includes(`|${user.id}|`);
    });
  }, [announcements, user]);

  const campusNotices = useMemo(
    () => announcements.filter((a) => !(a.title || '').startsWith('[GATEPASS]')).slice(0, 5),
    [announcements]
  );

  const examSchedule = useMemo<ExamScheduleItem[]>(() => {
    const customExamSlots = timetable.filter((t) =>
      (t.day || '').toLowerCase().startsWith('exam')
    );
    if (customExamSlots.length > 0) {
      return customExamSlots.map((slot) => {
        const parts = slot.day.split('|').map((s) => s.trim());
        return {
          examType: parts[1] || 'College Examination',
          subject: slot.subject,
          dateLabel: parts[2] || 'Scheduled Date',
          dayLabel: parts[3] || 'Exam Day',
          timeLabel: slot.time_slot,
          roomLabel: slot.room,
        };
      });
    }
    return DEFAULT_EXAM_SCHEDULE;
  }, [timetable]);

  const totalObtained = marks.reduce(
    (sum, m) => sum + (m.monthly_test || 0) + (m.mid_term || 0) + (m.pre_board || 0),
    0
  );
  const totalMax = marks.length * 185;
  const percentageNum = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
  const percentage = percentageNum.toFixed(1);

  const presentCount = attendance.filter((a) => a.status === 'Present').length;
  const attendancePctNum = attendance.length > 0 ? (presentCount / attendance.length) * 100 : 0;
  const attendancePct = attendancePctNum.toFixed(1);

  const pendingFeesTotal = fees
    .filter((f) => f.status === 'Pending')
    .reduce((sum, f) => sum + (f.amount || 0), 0);

  const advisorInsights = useMemo(() => {
    const subjectMap = new Map<string, { present: number; total: number }>();
    attendance.forEach((a) => {
      const curr = subjectMap.get(a.subject) || { present: 0, total: 0 };
      curr.total += 1;
      if (a.status === 'Present') curr.present += 1;
      subjectMap.set(a.subject, curr);
    });

    const diagnostics: SubjectDiagnostic[] = marks.map((m) => {
      const monthly = m.monthly_test || 0;
      const mid = m.mid_term || 0;
      const preBoard = m.pre_board || 0;
      const subTotal = monthly + mid + preBoard;
      const pct = (subTotal / 185) * 100;

      const monthlyPct = (monthly / 35) * 100;
      const midPct = (mid / 50) * 100;
      const preBoardPct = (preBoard / 100) * 100;

      let trend: 'improving' | 'declining' | 'stable' = 'stable';
      if (preBoard > 0 && monthly > 0) {
        if (preBoardPct - monthlyPct >= 6) trend = 'improving';
        else if (monthlyPct - preBoardPct >= 6) trend = 'declining';
      } else if (mid > 0 && monthly > 0) {
        if (midPct - monthlyPct >= 6) trend = 'improving';
        else if (monthlyPct - midPct >= 6) trend = 'declining';
      }

      const attEntry = subjectMap.get(m.subject);
      const subAttPct = attEntry && attEntry.total > 0 ? (attEntry.present / attEntry.total) * 100 : null;

      let riskLevel: 'critical' | 'moderate' | 'strong' = 'strong';
      const reasons: string[] = [];

      if (pct < 50) {
        riskLevel = 'critical';
        reasons.push(`Overall score is ${pct.toFixed(1)}% (below 50% passing benchmark)`);
      } else if (pct < 68) {
        riskLevel = 'moderate';
        reasons.push(`Score is ${pct.toFixed(1)}% — needs push to reach Board A-Grade (70%+)`);
      }

      if (trend === 'declining') {
        if (riskLevel === 'strong') riskLevel = 'moderate';
        reasons.push('Performance dropped from earlier tests to Pre-Board');
      }

      if (subAttPct !== null && subAttPct < 75) {
        if (riskLevel === 'strong') riskLevel = 'moderate';
        reasons.push(`Low class attendance (${subAttPct.toFixed(0)}%) affecting concept retention`);
      }

      const reason =
        reasons.length > 0
          ? reasons.join(' • ')
          : `Consistent ${pct.toFixed(1)}% score with strong exam readiness`;

      const targetAOne = Math.ceil(185 * 0.8);
      const marksNeededForAOne = Math.max(0, targetAOne - subTotal);

      let actionTip = `Maintain revision pace and solve past 5-year ${m.subject} Board papers.`;
      if (riskLevel === 'critical') {
        actionTip = `Priority Focus: Dedicate 45 mins daily to ${m.subject} core chapters, solve past MCQs, and book teacher doubt session.`;
      } else if (riskLevel === 'moderate') {
        actionTip = `Targeted Boost: Practice short questions & numericals in ${m.subject} to gain +${marksNeededForAOne} marks for A-1.`;
      }

      return {
        subject: m.subject,
        monthly,
        mid,
        preBoard,
        subTotal,
        pct,
        monthlyPct,
        midPct,
        preBoardPct,
        trend,
        attendancePct: subAttPct,
        riskLevel,
        reason,
        actionTip,
        marksNeededForAOne,
      };
    });

    diagnostics.sort((a, b) => a.pct - b.pct);

    const weakSubjects = diagnostics.filter((d) => d.riskLevel !== 'strong');
    const strongSubjects = diagnostics.filter((d) => d.riskLevel === 'strong');

    const assignRate = assignments.length > 0 ? (submissions.length / assignments.length) * 100 : 100;
    const readinessScore =
      marks.length > 0
        ? Math.min(
            100,
            Math.round(percentageNum * 0.65 + (attendance.length > 0 ? attendancePctNum : 85) * 0.25 + assignRate * 0.1)
          )
        : 0;

    let predictedGrade = 'Pending Exam Data';
    if (marks.length > 0) {
      if (percentageNum >= 80) predictedGrade = 'A-1 Grade (80%+)';
      else if (percentageNum >= 70) predictedGrade = 'A Grade (70–79%)';
      else if (percentageNum >= 60) predictedGrade = 'B Grade (60–69%)';
      else if (percentageNum >= 50) predictedGrade = 'C Grade (50–59%)';
      else predictedGrade = 'At Risk (<50% — Immediate Action Needed)';
    }

    return {
      diagnostics,
      weakSubjects,
      strongSubjects,
      readinessScore,
      predictedGrade,
    };
  }, [marks, attendance, assignments.length, submissions.length, percentageNum, attendancePctNum]);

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

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {activeDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto print:static print:bg-white print:p-0">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden my-8 print:shadow-none print:border-0 print:my-0 print:max-w-none">
            <div className="bg-[#0B1F4A] text-white px-6 py-3.5 flex items-center justify-between gap-3 print:hidden">
              <div className="flex items-center gap-2 text-sm font-bold">
                {activeDoc === 'challan' ? (
                  <>
                    <Receipt className="w-4 h-4 text-[#F26522]" />
                    <span>
                      {selectedFee?.status === 'Paid'
                        ? 'Official Paid Fee Receipt'
                        : 'Branded Fee Challan Voucher'}
                    </span>
                  </>
                ) : activeDoc === 'transcript' ? (
                  <>
                    <GraduationCap className="w-4 h-4 text-[#F26522]" />
                    <span>Official Academic Transcript</span>
                  </>
                ) : activeDoc === 'rollslip' ? (
                  <>
                    <IdCard className="w-4 h-4 text-[#F26522]" />
                    <span>Official Examination Roll Number Slip</span>
                  </>
                ) : (
                  <>
                    <DoorOpen className="w-4 h-4 text-[#F26522]" />
                    <span>Approved Campus Gate-Pass / Leave Slip</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={triggerPdfPrint}
                  className="bg-[#F26522] hover:bg-[#d95516] text-white px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDoc(null)}
                  className="bg-white/10 hover:bg-white/20 text-white p-1.5 rounded-lg cursor-pointer transition"
                  aria-label="Close document"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6 bg-white">
              <div className="h-1.5 w-full bg-gradient-to-r from-[#0B1F4A] via-[#0044CC] to-[#F26522] rounded-full" />

              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
                <div className="flex items-center gap-3.5">
                  <img
                    src="/logo.jpg"
                    alt="E-Complex College Logo"
                    className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0B1F4A]">
                      E-Complex College
                    </h2>
                    <p className="text-xs font-bold text-[#0044CC] uppercase tracking-wider">
                      Science, Commerce &amp; Arts • Intermediate Wing
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Block 13-D, Gulshan-e-Iqbal, Karachi • +92 300 8245910
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <span className="inline-block text-xs font-extrabold uppercase px-3 py-1 rounded-full bg-[#0044CC]/10 text-[#0044CC]">
                    {activeDoc === 'challan'
                      ? selectedFee?.status === 'Paid'
                        ? 'PAID FEE RECEIPT'
                        : 'FEE CHALLAN VOUCHER'
                      : activeDoc === 'transcript'
                      ? 'OFFICIAL TRANSCRIPT'
                      : activeDoc === 'rollslip'
                      ? 'ROLL NUMBER SLIP'
                      : 'CAMPUS GATE-PASS'}
                  </span>
                  <p className="text-xs font-semibold text-slate-600 mt-1.5">
                    Ref ID: #
                    {activeDoc === 'challan'
                      ? `CH-${selectedFee?.id || '001'}`
                      : activeDoc === 'transcript'
                      ? `TR-${user.roll_no || 'STD'}`
                      : activeDoc === 'rollslip'
                      ? `SLIP-${user.roll_no || 'STD'}`
                      : `GP-${selectedPass?.id || '001'}`}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs">
                <div>
                  <p className="text-slate-500 font-semibold uppercase text-[10px]">Student Name</p>
                  <p className="font-extrabold text-[#0B1F4A] text-sm mt-0.5">{user.full_name}</p>
                </div>
                <div>
                  <p className="text-slate-500 font-semibold uppercase text-[10px]">Roll Number</p>
                  <p className="font-extrabold text-[#F26522] text-sm mt-0.5">#{user.roll_no || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-slate-500 font-semibold uppercase text-[10px]">Batch</p>
                  <p className="font-bold text-slate-800 text-sm mt-0.5">{user.batch || '1st Year'}</p>
                </div>
                <div>
                  <p className="text-slate-500 font-semibold uppercase text-[10px]">Academic Group</p>
                  <p className="font-bold text-slate-800 text-sm mt-0.5">{user.student_group || 'General'}</p>
                </div>
              </div>

              {activeDoc === 'passslip' && selectedPass && (
                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-extrabold text-[#0B1F4A] text-base">
                      {selectedPass.passType}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-extrabold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {selectedPass.status}
                    </span>
                  </div>
                  <p className="text-slate-700">
                    <strong>Date:</strong> {selectedPass.dateLabel} • <strong>Time / Slot:</strong> {selectedPass.timeLabel}
                  </p>
                  <p className="text-slate-700">
                    <strong>Reason:</strong> {selectedPass.reason}
                  </p>
                </div>
              )}

              {activeDoc === 'challan' && selectedFee && (
                <div className="space-y-4">
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                          <th className="py-3 px-4 font-bold">Fee Description</th>
                          <th className="py-3 px-4 font-bold">Billing Period</th>
                          <th className="py-3 px-4 font-bold">Status</th>
                          <th className="py-3 px-4 font-bold text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-slate-200">
                          <td className="py-3.5 px-4 font-bold text-[#0B1F4A]">
                            Intermediate Coaching Tuition Fee
                          </td>
                          <td className="py-3.5 px-4 text-slate-700">{selectedFee.month}</td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-extrabold uppercase ${
                                selectedFee.status === 'Paid'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-orange-50 text-[#F26522] border border-orange-200'
                              }`}
                            >
                              {selectedFee.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-extrabold text-right text-[#0044CC]">
                            Rs. {(selectedFee.amount || 0).toLocaleString()}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <div>
                      <p>
                        <strong>Payment Date:</strong> {selectedFee.paid_date || 'Awaiting Clearance'}
                      </p>
                      <p className="mt-1">
                        Please retain this voucher/receipt for college accounts &amp; parent records.
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] uppercase font-bold text-slate-500">Total Payable / Cleared</p>
                      <p className="text-xl font-extrabold text-[#0B1F4A]">
                        Rs. {(selectedFee.amount || 0).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeDoc === 'transcript' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
                      <p className="text-[10px] font-bold uppercase text-slate-600">Aggregate Marks</p>
                      <p className="text-lg font-extrabold text-[#0044CC] mt-0.5">
                        {totalObtained} / {totalMax || 0}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <p className="text-[10px] font-bold uppercase text-slate-600">Overall Percentage</p>
                      <p className="text-lg font-extrabold text-[#0B1F4A] mt-0.5">{percentage}%</p>
                    </div>
                    <div className="p-3 rounded-xl bg-orange-50 border border-orange-200">
                      <p className="text-[10px] font-bold uppercase text-slate-600">Attendance Rate</p>
                      <p className="text-lg font-extrabold text-[#F26522] mt-0.5">{attendancePct}%</p>
                    </div>
                  </div>

                  {marks.length > 0 && (
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                            <th className="py-2.5 px-3 font-bold">Subject</th>
                            <th className="py-2.5 px-3 font-bold">Monthly (35)</th>
                            <th className="py-2.5 px-3 font-bold">Mid (50)</th>
                            <th className="py-2.5 px-3 font-bold">Pre-Board (100)</th>
                            <th className="py-2.5 px-3 font-bold">Total (185)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {marks.map((m) => {
                            const t = (m.monthly_test || 0) + (m.mid_term || 0) + (m.pre_board || 0);
                            return (
                              <tr key={m.id}>
                                <td className="py-2.5 px-3 font-bold text-[#0B1F4A]">{m.subject}</td>
                                <td className="py-2.5 px-3">{m.monthly_test ?? 0}</td>
                                <td className="py-2.5 px-3">{m.mid_term ?? 0}</td>
                                <td className="py-2.5 px-3">{m.pre_board ?? 0}</td>
                                <td className="py-2.5 px-3 font-extrabold text-[#0044CC]">{t}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {activeDoc === 'rollslip' && (
                <div className="space-y-4">
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                          <th className="py-2.5 px-3 font-bold">Subject</th>
                          <th className="py-2.5 px-3 font-bold">Date</th>
                          <th className="py-2.5 px-3 font-bold">Timing</th>
                          <th className="py-2.5 px-3 font-bold">Room / Hall</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {examSchedule.map((ex, i) => (
                          <tr key={`${ex.subject}-${i}`}>
                            <td className="py-2.5 px-3 font-bold text-[#0B1F4A]">{ex.subject}</td>
                            <td className="py-2.5 px-3 text-slate-700">{ex.dateLabel} ({ex.dayLabel})</td>
                            <td className="py-2.5 px-3 text-slate-700">{ex.timeLabel}</td>
                            <td className="py-2.5 px-3 font-semibold text-[#0044CC]">{ex.roomLabel}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="p-3.5 rounded-xl bg-orange-50/70 border border-orange-200 text-xs text-slate-700">
                    <strong>Examination Instructions:</strong> Bring this Roll Number Slip and college ID card 15 minutes before exam start time. Mobile phones and smartwatches are strictly prohibited inside exam rooms.
                  </div>
                </div>
              )}

              <div className="pt-6 border-t border-slate-200 flex items-end justify-between gap-6 text-xs text-slate-600">
                <div>
                  <p className="font-semibold text-slate-500">System Generated Record</p>
                  <p className="text-[11px] text-slate-400">E-Complex College Digital Portal</p>
                </div>
                <div className="text-center">
                  <div className="w-40 border-b border-slate-400 mb-1.5" />
                  <p className="font-bold text-[#0B1F4A]">Head Incharge / Principal</p>
                  <p className="text-[11px] text-slate-500">Authorized Signatory &amp; Stamp</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#0044CC] px-4 py-3 text-sm font-semibold text-white shadow-lg print:hidden">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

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

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8 print:hidden">
        {campusNotices.length > 0 && (
          <div className="bg-white border border-slate-200 border-l-4 border-l-[#F26522] rounded-2xl p-4 sm:p-5 shadow-sm space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F26522]">
              <Megaphone className="w-4 h-4" />
              <span>Latest Campus Notices</span>
            </div>
            <div className="space-y-1.5">
              {campusNotices.map((a) => (
                <p key={a.id} className="text-sm text-slate-700">
                  <strong className="font-bold text-[#0B1F4A]">{a.title}:</strong> {a.message}
                </p>
              ))}
            </div>
          </div>
        )}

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

        <div className="bg-white border border-slate-200 rounded-2xl p-2 flex flex-wrap gap-2 shadow-sm">
          {[
            { id: 'advisor', label: 'AI Academic Advisor', icon: BrainCircuit },
            { id: 'reports', label: 'Marks & Progress Report', icon: FileText },
            { id: 'datesheet', label: 'Date-Sheet & Roll Slip', icon: CalendarDays },
            { id: 'gatepass', label: `Gate-Pass & Leave (${myGatePasses.length})`, icon: DoorOpen },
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
                    ? tab.id === 'advisor' || tab.id === 'datesheet' || tab.id === 'gatepass'
                      ? 'bg-[#F26522] text-white shadow-sm'
                      : 'bg-[#0044CC] text-white shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-[#0B1F4A]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB: CAMPUS GATE-PASS & LEAVE REQUEST */}
        {activeTab === 'gatepass' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleCreateGatePass}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 h-fit shadow-sm"
            >
              <h2 className="text-base sm:text-lg font-extrabold text-[#0B1F4A] flex items-center gap-2">
                <DoorOpen className="w-5 h-5 text-[#F26522]" />
                <span>Request Gate-Pass / Leave</span>
              </h2>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Request Type</label>
                <select
                  value={passType}
                  onChange={(e) => setPassType(e.target.value as 'Early Gate-Pass' | 'Full-Day Leave')}
                  className="w-full bg-[#F8FAFC] text-slate-900 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                >
                  <option value="Early Gate-Pass">Early Gate-Pass</option>
                  <option value="Full-Day Leave">Full-Day Leave</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
                  <input
                    type="text"
                    required
                    value={passDate}
                    onChange={(e) => setPassDate(e.target.value)}
                    className="w-full bg-[#F8FAFC] text-slate-900 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Exit Time / Slot</label>
                  <input
                    type="text"
                    required
                    value={passTime}
                    onChange={(e) => setPassTime(e.target.value)}
                    placeholder="e.g. 11:30 AM"
                    className="w-full bg-[#F8FAFC] text-slate-900 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Reason</label>
                <textarea
                  rows={3}
                  required
                  value={passReason}
                  onChange={(e) => setPassReason(e.target.value)}
                  placeholder="Doctor appointment, family emergency, etc."
                  className="w-full bg-[#F8FAFC] text-slate-900 placeholder:text-slate-500 border border-slate-300 rounded-xl p-3 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                />
              </div>

              <button
                type="submit"
                disabled={submittingPass}
                className="w-full bg-[#0044CC] hover:bg-[#0B1F4A] disabled:opacity-50 text-white py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition"
              >
                <Send className="w-4 h-4" />
                <span>{submittingPass ? 'Submitting...' : 'Submit Request'}</span>
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="text-base sm:text-lg font-extrabold text-[#0B1F4A]">
                My Gate-Pass &amp; Leave History ({myGatePasses.length})
              </h2>

              {myGatePasses.length === 0 ? (
                <p className="text-sm text-slate-600 py-6 text-center">
                  No gate-pass or leave requests submitted yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {myGatePasses.map((gp) => (
                    <div
                      key={gp.id}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold text-[#0B1F4A]">{gp.passType}</span>
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                              gp.status === 'Approved'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : gp.status === 'Rejected'
                                ? 'bg-red-50 text-red-700 border border-red-200'
                                : 'bg-orange-50 text-[#F26522] border border-orange-200'
                            }`}
                          >
                            {gp.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          {gp.dateLabel} • {gp.timeLabel}
                        </p>
                        <p className="text-xs text-slate-700">{gp.reason}</p>
                      </div>

                      {gp.status === 'Approved' && (
                        <button
                          type="button"
                          onClick={() => openApprovedPassSlip(gp)}
                          className="bg-[#0044CC] hover:bg-[#0B1F4A] text-white px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Gate-Pass Slip</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'datesheet' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#0B1F4A]">
                  Exam Date-Sheet &amp; Roll Number Slip
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  Batch: <strong className="text-[#0044CC]">{user.batch || '1st Year'}</strong> • Roll No: <strong className="text-[#F26522]">#{user.roll_no || 'N/A'}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={openRollNumberSlip}
                className="bg-[#0044CC] hover:bg-[#0B1F4A] text-white px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition"
              >
                <IdCard className="w-4 h-4" />
                <span>Generate Roll # Slip PDF</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 text-xs uppercase">
                    <th className="py-3 px-4 font-bold">Exam Session</th>
                    <th className="py-3 px-4 font-bold">Subject</th>
                    <th className="py-3 px-4 font-bold">Date &amp; Day</th>
                    <th className="py-3 px-4 font-bold">Time</th>
                    <th className="py-3 px-4 font-bold">Room / Hall</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm text-slate-800">
                  {examSchedule.map((ex, idx) => (
                    <tr key={`${ex.subject}-${idx}`} className="hover:bg-slate-50/80">
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#0044CC] border border-blue-200">
                          {ex.examType}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-bold text-[#0B1F4A]">{ex.subject}</td>
                      <td className="py-3 px-4 text-slate-700">{ex.dateLabel} ({ex.dayLabel})</td>
                      <td className="py-3 px-4 text-slate-700">{ex.timeLabel}</td>
                      <td className="py-3 px-4 font-semibold text-[#F26522]">{ex.roomLabel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'advisor' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-[#0B1F4A] via-[#0044CC] to-[#0B1F4A] rounded-2xl p-6 text-white shadow-md">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-bold uppercase tracking-wider text-orange-200">
                    <Sparkles className="w-3.5 h-3.5 text-[#F26522]" />
                    <span>Smart Weak-Area Detector &amp; Visual Analytics</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold">
                    Board Readiness &amp; Performance Diagnosis
                  </h2>
                  <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
                    Real-time analysis of your Monthly Tests, Mid-Terms, Pre-Boards, Attendance, and Assignment consistency to pinpoint weak subjects before Board exams.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 shrink-0">
                  <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-4">
                    <p className="text-[11px] font-bold uppercase text-blue-200">Readiness Index</p>
                    <p className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                      {marks.length > 0 ? `${advisorInsights.readinessScore}/100` : 'N/A'}
                    </p>
                    <p className="text-[11px] text-orange-200 mt-0.5">Weighted composite</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-4">
                    <p className="text-[11px] font-bold uppercase text-blue-200">Projected Standing</p>
                    <p className="text-sm sm:text-base font-extrabold text-[#F26522] bg-white px-2.5 py-1 rounded-lg mt-1.5 inline-block">
                      {advisorInsights.predictedGrade}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {marks.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-2 shadow-sm">
                <BrainCircuit className="w-10 h-10 text-[#0044CC] mx-auto" />
                <h3 className="text-base font-extrabold text-[#0B1F4A]">
                  Awaiting Exam Scores for AI &amp; Chart Analysis
                </h3>
                <p className="text-sm text-slate-600 max-w-lg mx-auto">
                  As soon as your subject teachers upload Monthly Test, Mid-Term, or Pre-Board marks, your visual subject bars, weak-area detector, and study plan will activate automatically.
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <h3 className="text-base sm:text-lg font-extrabold text-[#0B1F4A] flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-[#F26522]" />
                        <span>
                          Detected Focus Areas ({advisorInsights.weakSubjects.length})
                        </span>
                      </h3>
                      <span className="text-xs font-semibold text-slate-500">
                        Sorted by Priority
                      </span>
                    </div>

                    {advisorInsights.weakSubjects.length === 0 ? (
                      <div className="p-5 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-3">
                        <Award className="w-6 h-6 text-[#0044CC] shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-extrabold text-[#0B1F4A]">
                            Zero Weak Subjects Detected!
                          </p>
                          <p className="text-xs sm:text-sm text-slate-700 mt-1">
                            Every evaluated subject is currently performing above the 68% benchmark with steady attendance. Keep practicing full-length Board past papers!
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3.5">
                        {advisorInsights.weakSubjects.map((item) => (
                          <div
                            key={item.subject}
                            className={`p-4 rounded-xl border space-y-2 ${
                              item.riskLevel === 'critical'
                                ? 'bg-orange-50/70 border-orange-300'
                                : 'bg-slate-50 border-slate-200'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-extrabold text-[#0B1F4A]">
                                  {item.subject}
                                </span>
                                <span
                                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                                    item.riskLevel === 'critical'
                                      ? 'bg-[#F26522] text-white'
                                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                                  }`}
                                >
                                  {item.riskLevel === 'critical' ? 'High Priority' : 'Needs Boost'}
                                </span>
                              </div>
                              <span className="text-sm font-extrabold text-[#0044CC]">
                                {item.pct.toFixed(1)}% ({item.subTotal}/185)
                              </span>
                            </div>

                            <p className="text-xs text-slate-700 font-medium">{item.reason}</p>

                            <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-800 flex items-start gap-2">
                              <Target className="w-4 h-4 text-[#0044CC] shrink-0 mt-0.5" />
                              <span>
                                <strong>Recommended Action:</strong> {item.actionTip}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                    <div className="border-b border-slate-200 pb-3">
                      <h3 className="text-base sm:text-lg font-extrabold text-[#0B1F4A]">
                        Subject Mastery &amp; Trend
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Score progression from Monthly Test to Pre-Board
                      </p>
                    </div>

                    <div className="space-y-4">
                      {advisorInsights.diagnostics.map((d) => (
                        <div key={d.subject} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs sm:text-sm">
                            <span className="font-bold text-[#0B1F4A]">{d.subject}</span>
                            <div className="flex items-center gap-2">
                              {d.trend === 'improving' && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                                  <TrendingUp className="w-3 h-3" /> Improving
                                </span>
                              )}
                              {d.trend === 'declining' && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#F26522] bg-orange-50 px-2 py-0.5 rounded-full">
                                  <TrendingDown className="w-3 h-3" /> Dropping
                                </span>
                              )}
                              <span className="font-extrabold text-slate-900">
                                {d.pct.toFixed(0)}%
                              </span>
                            </div>
                          </div>

                          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                d.riskLevel === 'critical'
                                  ? 'bg-[#F26522]'
                                  : d.riskLevel === 'moderate'
                                  ? 'bg-amber-500'
                                  : 'bg-[#0044CC]'
                              }`}
                              style={{ width: `${Math.min(100, Math.max(4, d.pct))}%` }}
                            />
                          </div>

                          <div className="flex justify-between text-[11px] text-slate-500">
                            <span>
                              {d.marksNeededForAOne > 0
                                ? `+${d.marksNeededForAOne} marks needed for A-1 (80%)`
                                : 'A-1 Benchmark Achieved'}
                            </span>
                            <span>
                              Att: {d.attendancePct !== null ? `${d.attendancePct.toFixed(0)}%` : 'N/A'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                    <div>
                      <h3 className="text-base sm:text-lg font-extrabold text-[#0B1F4A] flex items-center gap-2">
                        <BarChart3 className="w-5 h-5 text-[#0044CC]" />
                        <span>Visual Exam Comparison Chart (Monthly vs. Mid-Term vs. Pre-Board)</span>
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Percentage accuracy across exam stages per subject
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-semibold">
                      <span className="inline-flex items-center gap-1.5 text-slate-700">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#0B1F4A]" /> Monthly (35)
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-slate-700">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#0044CC]" /> Mid-Term (50)
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-slate-700">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#F26522]" /> Pre-Board (100)
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {advisorInsights.diagnostics.map((item) => (
                      <div
                        key={`chart-${item.subject}`}
                        className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-extrabold text-[#0B1F4A]">{item.subject}</span>
                          <span className="text-xs font-extrabold text-[#0044CC]">
                            Total: {item.subTotal}/185 ({item.pct.toFixed(1)}%)
                          </span>
                        </div>

                        <div className="space-y-2 text-xs">
                          <div>
                            <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                              <span>Monthly Test ({item.monthly}/35)</span>
                              <span className="font-bold">{item.monthlyPct.toFixed(0)}%</span>
                            </div>
                            <div className="w-full h-2 bg-white rounded-full overflow-hidden border border-slate-200">
                              <div
                                className="h-full bg-[#0B1F4A] rounded-full"
                                style={{ width: `${Math.min(100, item.monthlyPct)}%` }}
                              />
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                              <span>Mid-Term ({item.mid}/50)</span>
                              <span className="font-bold">{item.midPct.toFixed(0)}%</span>
                            </div>
                            <div className="w-full h-2 bg-white rounded-full overflow-hidden border border-slate-200">
                              <div
                                className="h-full bg-[#0044CC] rounded-full"
                                style={{ width: `${Math.min(100, item.midPct)}%` }}
                              />
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                              <span>Pre-Board ({item.preBoard}/100)</span>
                              <span className="font-bold">{item.preBoardPct.toFixed(0)}%</span>
                            </div>
                            <div className="w-full h-2 bg-white rounded-full overflow-hidden border border-slate-200">
                              <div
                                className="h-full bg-[#F26522] rounded-full"
                                style={{ width: `${Math.min(100, item.preBoardPct)}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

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
                onClick={openOfficialTranscript}
                className="bg-[#F26522] hover:bg-[#d95516] text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 cursor-pointer transition"
              >
                <GraduationCap className="w-4 h-4" />
                <span>Official Transcript PDF</span>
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
                      <th className="py-3 px-4 font-bold">Voucher / Receipt</th>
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
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => openFeeVoucher(f)}
                            className="bg-[#0044CC] hover:bg-[#0B1F4A] text-white px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition"
                          >
                            <Receipt className="w-3.5 h-3.5" />
                            <span>{f.status === 'Paid' ? 'Paid Receipt PDF' : 'Challan PDF'}</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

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
                    {timetable.filter((t) => !(t.day || '').toLowerCase().startsWith('exam')).map((t) => (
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