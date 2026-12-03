'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  LogOut,
  Users,
  CreditCard,
  Clock,
  MessageSquare,
  FileSpreadsheet,
  UserPlus,
  CheckCircle2,
  Megaphone,
  BellRing,
  Send,
  Copy,
  AlertCircle,
  Phone,
} from 'lucide-react';

interface AdminProfile {
  id: string;
  full_name: string;
  email: string;
  role: string;
}

interface MemberRow {
  id: string;
  full_name: string;
  email: string;
  role: 'student' | 'teacher' | 'admin';
  roll_no: string | null;
  batch: string | null;
  student_group: string | null;
  subject: string | null;
  parent_phone?: string | null;
}

interface FeeRecord {
  id: string;
  student_id: string;
  month: string;
  amount: number;
  status: 'Paid' | 'Pending';
  paid_date: string | null;
  profiles?: {
    full_name: string;
    roll_no: string | null;
    batch: string | null;
    parent_phone?: string | null;
  } | null;
}

interface TimetableEntry {
  id: string;
  batch: string;
  day: string;
  time_slot: string;
  subject: string;
  teacher_name: string;
  room: string;
}

interface InquiryRecord {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  program: string;
  message: string;
  status: string;
  created_at: string;
}

interface MasterMarkRow {
  id: string;
  student_id: string;
  subject: string;
  monthly_test: number;
  mid_term: number;
  pre_board: number;
  profiles?: {
    full_name: string;
    roll_no: string | null;
    batch: string | null;
    parent_phone?: string | null;
  } | null;
}

interface AttendanceAlertRow {
  id: string;
  student_id: string;
  subject: string;
  date: string;
  status: string;
}

interface ParentAlertItem {
  key: string;
  studentId: string;
  category: 'Absence' | 'Fee Due' | 'Result Update';
  studentName: string;
  rollNo: string;
  batch: string;
  parentPhone: string;
  detailLine: string;
  messageText: string;
}

function normalizeWhatsAppPhone(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('92')) return digits;
  if (digits.startsWith('0')) return `92${digits.slice(1)}`;
  if (digits.length === 10 && digits.startsWith('3')) return `92${digits}`;
  return digits;
}

export default function AdminPortalPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [activeTab, setActiveTab] = useState<
    'users' | 'fees' | 'timetable' | 'inquiries' | 'reports' | 'alerts'
  >('users');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const [members, setMembers] = useState<MemberRow[]>([]);
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [timetable, setTimetable] = useState<TimetableEntry[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [masterMarks, setMasterMarks] = useState<MasterMarkRow[]>([]);
  const [attendanceRows, setAttendanceRows] = useState<AttendanceAlertRow[]>([]);

  const [alertFilter, setAlertFilter] = useState<'All' | 'Absence' | 'Fee Due' | 'Result Update'>('All');
  const [sentKeys, setSentKeys] = useState<string[]>([]);
  const [phoneOverrideMap, setPhoneOverrideMap] = useState<{ [studentId: string]: string }>({});

  const [newRole, setNewRole] = useState<'student' | 'teacher'>('student');
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newParentPhone, setNewParentPhone] = useState('');
  const [newPassword, setNewPassword] = useState('123456');
  const [newRollNo, setNewRollNo] = useState('');
  const [newBatch, setNewBatch] = useState<'1st Year' | '2nd Year'>('1st Year');
  const [newGroup, setNewGroup] = useState('Pre-Engineering');
  const [newSubject, setNewSubject] = useState('Physics');
  const [creatingUser, setCreatingUser] = useState(false);

  const [feeStudentId, setFeeStudentId] = useState('');
  const [feeMonth, setFeeMonth] = useState('December 2026');
  const [feeAmount, setFeeAmount] = useState('5500');
  const [creatingFee, setCreatingFee] = useState(false);

  const [ttBatch, setTtBatch] = useState<'1st Year' | '2nd Year'>('1st Year');
  const [ttDay, setTtDay] = useState('Monday');
  const [ttSlot, setTtSlot] = useState('03:00 PM - 04:00 PM');
  const [ttSubject, setTtSubject] = useState('Physics');
  const [ttTeacher, setTtTeacher] = useState('');
  const [ttRoom, setTtRoom] = useState('Room 101');
  const [creatingTt, setCreatingTt] = useState(false);

  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeMsg, setNoticeMsg] = useState('');
  const [postingNotice, setPostingNotice] = useState(false);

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
      const parsed: AdminProfile = JSON.parse(saved);
      if (parsed.role !== 'admin') {
        router.push('/login');
        return;
      }

      setAdmin(parsed);
      loadAllAdminData();
    } catch {
      router.push('/login');
    }
  }, [router]);

  const loadAllAdminData = async () => {
    setLoading(true);
    try {
      const [usersRes, feesRes, ttRes, inqRes, marksRes, attRes] = await Promise.all([
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
        supabase
          .from('fees')
          .select('*, profiles(full_name, roll_no, batch, parent_phone)')
          .order('id', { ascending: false }),
        supabase.from('timetable').select('*').order('id', { ascending: true }),
        supabase.from('inquiries').select('*').order('created_at', { ascending: false }),
        supabase.from('marks').select('*, profiles(full_name, roll_no, batch, parent_phone)'),
        supabase.from('attendance').select('*').order('date', { ascending: false }),
      ]);

      const allMembers = (usersRes.data || []) as MemberRow[];
      setMembers(allMembers);

      const initialPhones: { [id: string]: string } = {};
      allMembers.forEach((m) => {
        if (m.parent_phone) {
          initialPhones[m.id] = m.parent_phone;
        }
      });
      setPhoneOverrideMap((prev) => ({ ...initialPhones, ...prev }));

      const firstStudent = allMembers.find((m) => m.role === 'student');
      if (firstStudent) {
        setFeeStudentId((prev) => prev || firstStudent.id);
      }

      setFees((feesRes.data || []) as FeeRecord[]);
      setTimetable((ttRes.data || []) as TimetableEntry[]);
      setInquiries((inqRes.data || []) as InquiryRecord[]);
      setMasterMarks((marksRes.data || []) as MasterMarkRow[]);
      setAttendanceRows((attRes.data || []) as AttendanceAlertRow[]);
    } finally {
      setLoading(false);
    }
  };

  const parentAlerts = useMemo(() => {
    const studentById = new Map<string, MemberRow>();
    members
      .filter((m) => m.role === 'student')
      .forEach((s) => studentById.set(s.id, s));

    const items: ParentAlertItem[] = [];

    attendanceRows
      .filter((a) => a.status === 'Absent')
      .forEach((att) => {
        const st = studentById.get(att.student_id);
        const name = st?.full_name || 'Student';
        const roll = st?.roll_no || 'N/A';
        const batch = st?.batch || '1st Year';
        const phone = phoneOverrideMap[att.student_id] || st?.parent_phone || '';
        items.push({
          key: `abs-${att.id}`,
          studentId: att.student_id,
          category: 'Absence',
          studentName: name,
          rollNo: roll,
          batch,
          parentPhone: phone,
          detailLine: `Absent in ${att.subject} on ${att.date}`,
          messageText: `E-Complex College Alert: Dear Parent, your ward ${name} (Roll #${roll}, ${batch}) was marked ABSENT in ${att.subject} on ${att.date}. Please contact the Head Incharge office if needed.`,
        });
      });

    fees
      .filter((f) => f.status === 'Pending')
      .forEach((f) => {
        const st = studentById.get(f.student_id);
        const name = f.profiles?.full_name || st?.full_name || 'Student';
        const roll = f.profiles?.roll_no || st?.roll_no || 'N/A';
        const batch = f.profiles?.batch || st?.batch || '1st Year';
        const phone =
          phoneOverrideMap[f.student_id] || f.profiles?.parent_phone || st?.parent_phone || '';
        const amt = (f.amount || 0).toLocaleString();
        items.push({
          key: `fee-${f.id}`,
          studentId: f.student_id,
          category: 'Fee Due',
          studentName: name,
          rollNo: roll,
          batch,
          parentPhone: phone,
          detailLine: `Pending Challan: Rs. ${amt} (${f.month})`,
          messageText: `E-Complex College Fee Reminder: Dear Parent, monthly tuition fee of Rs. ${amt} for ${f.month} is currently PENDING for ${name} (Roll #${roll}, ${batch}). Kindly clear dues promptly.`,
        });
      });

    const marksByStudent = new Map<string, MasterMarkRow[]>();
    masterMarks.forEach((m) => {
      const list = marksByStudent.get(m.student_id) || [];
      list.push(m);
      marksByStudent.set(m.student_id, list);
    });

    marksByStudent.forEach((rows, studentId) => {
      const st = studentById.get(studentId);
      const name = rows[0]?.profiles?.full_name || st?.full_name || 'Student';
      const roll = rows[0]?.profiles?.roll_no || st?.roll_no || 'N/A';
      const batch = rows[0]?.profiles?.batch || st?.batch || '1st Year';
      const phone =
        phoneOverrideMap[studentId] || rows[0]?.profiles?.parent_phone || st?.parent_phone || '';
      const obtained = rows.reduce(
        (acc, r) => acc + (r.monthly_test || 0) + (r.mid_term || 0) + (r.pre_board || 0),
        0
      );
      const maxMarks = rows.length * 185;
      const pct = maxMarks > 0 ? ((obtained / maxMarks) * 100).toFixed(1) : '0.0';

      items.push({
        key: `res-${studentId}`,
        studentId,
        category: 'Result Update',
        studentName: name,
        rollNo: roll,
        batch,
        parentPhone: phone,
        detailLine: `Exam Standing: ${obtained}/${maxMarks} (${pct}%) across ${rows.length} subject(s)`,
        messageText: `E-Complex College Academic Update: Dear Parent, ${name} (Roll #${roll}, ${batch}) has scored ${obtained}/${maxMarks} (${pct}%) across ${rows.length} evaluated subject(s). Full report card is live on the Student Portal.`,
      });
    });

    return items;
  }, [members, attendanceRows, fees, masterMarks, phoneOverrideMap]);

  const filteredAlerts = useMemo(() => {
    if (alertFilter === 'All') return parentAlerts;
    return parentAlerts.filter((a) => a.category === alertFilter);
  }, [parentAlerts, alertFilter]);

  const handleSaveParentPhone = async (studentId: string, rawPhone: string) => {
    const cleaned = rawPhone.trim();
    setPhoneOverrideMap((prev) => ({ ...prev, [studentId]: cleaned }));
    const { error } = await supabase
      .from('profiles')
      .update({ parent_phone: cleaned || null })
      .eq('id', studentId);

    if (error) {
      showNotice('Saved for session (run SQL to persist parent_phone column).');
    } else {
      showNotice('Parent WhatsApp number saved to database!');
      await loadAllAdminData();
    }
  };

  const handleCopyAlert = async (item: ParentAlertItem) => {
    try {
      await navigator.clipboard.writeText(item.messageText);
      setSentKeys((prev) => (prev.includes(item.key) ? prev : [...prev, item.key]));
      showNotice(`Alert copied & logged for ${item.studentName}`);
    } catch {
      showNotice('Could not copy automatically.');
    }
  };

  const handleWhatsAppShare = (item: ParentAlertItem) => {
    const normalizedPhone = normalizeWhatsAppPhone(item.parentPhone);
    if (!normalizedPhone) {
      showNotice('Please enter parent WhatsApp number first.');
      return;
    }
    setSentKeys((prev) => (prev.includes(item.key) ? prev : [...prev, item.key]));
    const url = `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(item.messageText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    showNotice(`Opening WhatsApp for ${item.studentName} (+${normalizedPhone})`);
  };

  const handleCreateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;

    setCreatingUser(true);
    const payload =
      newRole === 'student'
        ? {
            full_name: newName.trim(),
            email: newEmail.trim().toLowerCase(),
            password: newPassword.trim() || '123456',
            role: 'student',
            roll_no: newRollNo.trim() || null,
            batch: newBatch,
            student_group: newGroup,
            subject: (null as unknown as string),
            parent_phone: newParentPhone.trim() || null,
          }
        : {
            full_name: newName.trim(),
            email: newEmail.trim().toLowerCase(),
            password: newPassword.trim() || 'teacher123',
            role: 'teacher',
            roll_no: null,
            batch: (null as unknown as '1st Year'),
            student_group: (null as unknown as string),
            subject: newSubject,
            parent_phone: null,
          };

    const { error } = await supabase.from('profiles').insert(payload);
    setCreatingUser(false);

    if (error) {
      showNotice(`Could not create account: ${error.message}`);
    } else {
      setNewName('');
      setNewEmail('');
      setNewParentPhone('');
      setNewRollNo('');
      showNotice(`${newRole === 'student' ? 'Student' : 'Teacher'} account created!`);
      await loadAllAdminData();
    }
  };

  const handleGenerateFee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feeStudentId || !feeMonth.trim() || !feeAmount) return;

    setCreatingFee(true);
    const { error } = await supabase.from('fees').insert({
      student_id: feeStudentId,
      month: feeMonth.trim(),
      amount: Number(feeAmount) || 0,
      status: 'Pending',
      paid_date: null,
    });
    setCreatingFee(false);

    if (error) {
      showNotice('Could not generate fee challan.');
    } else {
      showNotice('Fee challan generated!');
      const { data } = await supabase
        .from('fees')
        .select('*, profiles(full_name, roll_no, batch, parent_phone)')
        .order('id', { ascending: false });
      setFees((data || []) as FeeRecord[]);
    }
  };

  const handleMarkPaid = async (feeId: string) => {
    const today = new Date().toISOString().split('T')[0];
    const { error } = await supabase
      .from('fees')
      .update({ status: 'Paid', paid_date: today })
      .eq('id', feeId);

    if (!error) {
      showNotice('Challan marked as Paid!');
      const { data } = await supabase
        .from('fees')
        .select('*, profiles(full_name, roll_no, batch, parent_phone)')
        .order('id', { ascending: false });
      setFees((data || []) as FeeRecord[]);
    }
  };

  const handleAddTimetable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ttTeacher.trim() || !ttSlot.trim()) return;

    setCreatingTt(true);
    const { error } = await supabase.from('timetable').insert({
      batch: ttBatch,
      day: ttDay,
      time_slot: ttSlot.trim(),
      subject: ttSubject,
      teacher_name: ttTeacher.trim(),
      room: ttRoom.trim() || 'Room 101',
    });
    setCreatingTt(false);

    if (error) {
      showNotice('Could not add timetable slot.');
    } else {
      setTtTeacher('');
      showNotice('Timetable slot added!');
      const { data } = await supabase.from('timetable').select('*').order('id', { ascending: true });
      setTimetable((data || []) as TimetableEntry[]);
    }
  };

  const handlePublishNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!admin || !noticeTitle.trim() || !noticeMsg.trim()) return;

    setPostingNotice(true);
    const { error } = await supabase.from('announcements').insert({
      title: noticeTitle.trim(),
      message: noticeMsg.trim(),
      created_by: admin.id,
    });
    setPostingNotice(false);

    if (error) {
      showNotice('Could not publish announcement.');
    } else {
      setNoticeTitle('');
      setNoticeMsg('');
      showNotice('Campus notice published to students!');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('apex_user');
    router.push('/login');
  };

  if (loading || !admin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-[#0B1F4A]">
        <div className="flex items-center gap-3 bg-white border border-slate-200 px-5 py-3.5 rounded-2xl shadow-sm">
          <span className="w-3 h-3 rounded-full bg-[#F26522] animate-ping" />
          <span className="text-sm font-semibold">Loading Head Incharge Portal...</span>
        </div>
      </div>
    );
  }

  const studentsList = members.filter((m) => m.role === 'student');
  const teachersList = members.filter((m) => m.role === 'teacher');
  const firstYearCount = studentsList.filter((s) => s.batch === '1st Year').length;
  const secondYearCount = studentsList.filter((s) => s.batch === '2nd Year').length;
  const collectedFees = fees
    .filter((f) => f.status === 'Paid')
    .reduce((sum, f) => sum + (f.amount || 0), 0);
  const newInquiriesCount = inquiries.filter((i) => i.status === 'New').length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#0044CC] px-4 py-3 text-sm font-semibold text-white shadow-lg">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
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
                <h1 className="text-base sm:text-lg font-extrabold text-[#0044CC]">
                  Head Incharge / Admin Portal
                </h1>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#F26522]/15 text-[#F26522]">
                  E-Complex College
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {admin.full_name} ΓÇó Complete Academic &amp; Campus Control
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <p className="text-xs font-bold uppercase text-slate-500">Total Students</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#0044CC] mt-1">
              {studentsList.length}
            </p>
            <p className="text-xs text-slate-600 mt-1">
              1st Yr: {firstYearCount} ΓÇó 2nd Yr: {secondYearCount}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <p className="text-xs font-bold uppercase text-slate-500">Faculty Members</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#0B1F4A] mt-1">
              {teachersList.length}
            </p>
            <p className="text-xs text-slate-600 mt-1">Active subject teachers</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <p className="text-xs font-bold uppercase text-slate-500">Collected Fees</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#0044CC] mt-1">
              Rs. {collectedFees.toLocaleString()}
            </p>
            <p className="text-xs text-slate-600 mt-1">
              {fees.filter((f) => f.status === 'Paid').length} paid challan(s)
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <p className="text-xs font-bold uppercase text-slate-500">Parent Alerts Ready</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#F26522] mt-1">
              {parentAlerts.length}
            </p>
            <p className="text-xs text-slate-600 mt-1">
              {newInquiriesCount} new admission inquiry(ies)
            </p>
          </div>
        </div>

                {/* PRINCIPAL VISUAL ANALYTICS: FEE RECOVERY & BATCH DISTRIBUTION */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1F4A]">
                Fee Recovery Progress
              </p>
              <span className="text-xs font-extrabold text-[#0044CC]">
                {collectedFees + fees.filter((f) => f.status === 'Pending').reduce((s, f) => s + (f.amount || 0), 0) > 0
                  ? `${Math.round((collectedFees / (collectedFees + fees.filter((f) => f.status === 'Pending').reduce((s, f) => s + (f.amount || 0), 0))) * 100)}%`
                  : '0%'}
              </span>
            </div>
            <div className="w-full h-3 bg-orange-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0044CC] rounded-full transition-all"
                style={{
                  width: `${
                    collectedFees + fees.filter((f) => f.status === 'Pending').reduce((s, f) => s + (f.amount || 0), 0) > 0
                      ? Math.min(100, Math.round((collectedFees / (collectedFees + fees.filter((f) => f.status === 'Pending').reduce((s, f) => s + (f.amount || 0), 0))) * 100))
                      : 0
                  }%`,
                }}
              />
            </div>
            <div className="flex justify-between text-xs text-slate-600">
              <span>Collected: <strong className="text-[#0044CC]">Rs. {collectedFees.toLocaleString()}</strong></span>
              <span>Pending: <strong className="text-[#F26522]">Rs. {fees.filter((f) => f.status === 'Pending').reduce((s, f) => s + (f.amount || 0), 0).toLocaleString()}</strong></span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1F4A]">
                Student Batch Split (1st Year vs. 2nd Year)
              </p>
              <span className="text-xs font-extrabold text-[#F26522]">
                {studentsList.length} Total
              </span>
            </div>
            <div className="w-full h-3 bg-[#F26522]/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0B1F4A] rounded-full transition-all"
                style={{
                  width: `${studentsList.length > 0 ? Math.round((firstYearCount / studentsList.length) * 100) : 50}%`,
                }}
              />
            </div>
            <div className="flex justify-between text-xs text-slate-600">
              <span>1st Year: <strong className="text-[#0B1F4A]">{firstYearCount}</strong></span>
              <span>2nd Year: <strong className="text-[#F26522]">{secondYearCount}</strong></span>
            </div>
          </div>
        </div>
<div className="bg-white border border-slate-200 rounded-2xl p-2 flex flex-wrap gap-2 shadow-sm">
          {[
            { id: 'alerts', label: `Parent Alerts (${parentAlerts.length})`, icon: BellRing },
            { id: 'users', label: 'Students & Teachers', icon: Users },
            { id: 'fees', label: 'Fee Challans', icon: CreditCard },
            { id: 'timetable', label: 'Timetable', icon: Clock },
            { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: MessageSquare },
            { id: 'reports', label: 'Master Results & Notices', icon: FileSpreadsheet },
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
                    ? tab.id === 'alerts' || tab.id === 'fees'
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

        {activeTab === 'alerts' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-[#0B1F4A] via-[#0044CC] to-[#0B1F4A] rounded-2xl p-6 text-white shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-orange-200">
                  Automated Parent WhatsApp Engine
                </p>
                <h2 className="text-xl sm:text-2xl font-extrabold">
                  Absence, Fee Challan &amp; Result Parent Alerts
                </h2>
                <p className="text-xs sm:text-sm text-blue-100 max-w-2xl">
                  Add or verify parent WhatsApp numbers (e.g. 03001234567) and open WhatsApp directly with pre-filled academic, fee, or absence alerts.
                </p>
              </div>
              <div className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 shrink-0">
                <p className="text-[11px] font-bold uppercase text-blue-200">Dispatched This Session</p>
                <p className="text-2xl font-extrabold text-white mt-0.5">
                  {sentKeys.length} / {parentAlerts.length}
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {(['All', 'Absence', 'Fee Due', 'Result Update'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setAlertFilter(cat)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      alertFilter === cat
                        ? 'bg-[#0044CC] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <span className="text-xs font-semibold text-slate-600">
                Showing {filteredAlerts.length} alert(s)
              </span>
            </div>

            {filteredAlerts.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-2 shadow-sm">
                <AlertCircle className="w-9 h-9 text-[#0044CC] mx-auto" />
                <p className="text-sm font-bold text-[#0B1F4A]">
                  No Parent Alerts for Selected Filter
                </p>
                <p className="text-xs text-slate-600">
                  Absences, pending fee challans, and exam marks automatically trigger parent alerts here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredAlerts.map((item) => {
                  const isSent = sentKeys.includes(item.key);
                  const currentPhoneVal = phoneOverrideMap[item.studentId] ?? item.parentPhone;
                  return (
                    <div
                      key={item.key}
                      className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                                item.category === 'Absence'
                                  ? 'bg-orange-50 text-[#F26522] border border-orange-200'
                                  : item.category === 'Fee Due'
                                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                  : 'bg-blue-50 text-[#0044CC] border border-blue-200'
                              }`}
                            >
                              {item.category}
                            </span>
                            {isSent && (
                              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                Sent / Copied
                              </span>
                            )}
                          </div>
                          <h3 className="text-base font-extrabold text-[#0B1F4A] mt-1.5">
                            {item.studentName}{' '}
                            <span className="text-xs font-semibold text-slate-500">
                              (Roll #{item.rollNo} ΓÇó {item.batch})
                            </span>
                          </h3>
                          <p className="text-xs font-semibold text-slate-700 mt-0.5">
                            {item.detailLine}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <Phone className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                          <input
                            type="text"
                            value={currentPhoneVal}
                            onChange={(e) =>
                              setPhoneOverrideMap((prev) => ({
                                ...prev,
                                [item.studentId]: e.target.value,
                              }))
                            }
                            placeholder="Parent WhatsApp (03001234567)"
                            className="w-full bg-[#F8FAFC] text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-xl pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:bg-white focus:border-[#0044CC]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSaveParentPhone(item.studentId, currentPhoneVal)}
                          className="bg-slate-100 hover:bg-slate-200 text-[#0B1F4A] border border-slate-300 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition shrink-0"
                        >
                          Save No.
                        </button>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                        {item.messageText}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleWhatsAppShare(item)}
                          className="bg-[#0044CC] hover:bg-[#0B1F4A] text-white px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Send via WhatsApp</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyAlert(item)}
                          className="bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Alert</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'users' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleCreateMember}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 h-fit shadow-sm"
            >
              <h2 className="text-base sm:text-lg font-extrabold text-[#0B1F4A] flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#0044CC]" />
                <span>Register Student / Teacher</span>
              </h2>

              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 border border-slate-200">
                {(['student', 'teacher'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setNewRole(r)}
                    className={`py-2 rounded-lg text-xs font-bold capitalize transition cursor-pointer ${
                      newRole === r
                        ? 'bg-[#0044CC] text-white shadow-sm'
                        : 'text-slate-700 hover:bg-white'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full bg-[#F8FAFC] text-slate-900 placeholder:text-slate-500 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Portal Email</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="name@ecomplexcollege.edu.pk"
                  className="w-full bg-[#F8FAFC] text-slate-900 placeholder:text-slate-500 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                />
              </div>

              {newRole === 'student' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Parent WhatsApp Number
                  </label>
                  <input
                    type="text"
                    value={newParentPhone}
                    onChange={(e) => setNewParentPhone(e.target.value)}
                    placeholder="e.g. 03008245910"
                    className="w-full bg-[#F8FAFC] text-slate-900 placeholder:text-slate-500 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                <input
                  type="text"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-[#F8FAFC] text-slate-900 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                />
              </div>

              {newRole === 'student' ? (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Roll No.</label>
                      <input
                        type="text"
                        value={newRollNo}
                        onChange={(e) => setNewRollNo(e.target.value)}
                        placeholder="e.g. 105"
                        className="w-full bg-[#F8FAFC] text-slate-900 placeholder:text-slate-500 border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Batch</label>
                      <select
                        value={newBatch}
                        onChange={(e) => setNewBatch(e.target.value as '1st Year' | '2nd Year')}
                        className="w-full bg-[#F8FAFC] text-slate-900 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                      >
                        <option value="1st Year">1st Year</option>
                        <option value="2nd Year">2nd Year</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Group</label>
                    <select
                      value={newGroup}
                      onChange={(e) => setNewGroup(e.target.value)}
                      className="w-full bg-[#F8FAFC] text-slate-900 border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                    >
                      <option value="Pre-Engineering">Pre-Engineering</option>
                      <option value="Pre-Medical">Pre-Medical</option>
                      <option value="Commerce">Commerce</option>
                      <option value="Computer Science">Computer Science</option>
                      <option value="Arts / Humanities">Arts / Humanities</option>
                    </select>
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned Subject</label>
                  <select
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    className="w-full bg-[#F8FAFC] text-slate-900 border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                  >
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Biology">Biology</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="English">English</option>
                  </select>
                </div>
              )}

              <button
                type="submit"
                disabled={creatingUser}
                className="w-full bg-[#0044CC] hover:bg-[#0B1F4A] disabled:opacity-50 text-white py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition"
              >
                {creatingUser ? 'Creating...' : 'Create Account'}
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="text-base sm:text-lg font-extrabold text-[#0B1F4A]">
                Registered Users ({members.length})
              </h2>

              <div className="divide-y divide-slate-200">
                {members.map((m) => (
                  <div key={m.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#0B1F4A]">{m.full_name}</p>
                      <p className="text-xs text-slate-600">
                        {m.email}
                        {m.role === 'student'
                          ? ` ΓÇó ${m.batch || 'Batch N/A'} ΓÇó ${m.student_group || 'General'}${m.roll_no ? ` ΓÇó Roll #${m.roll_no}` : ''}${m.parent_phone ? ` ΓÇó Parent WA: ${m.parent_phone}` : ''}`
                          : m.role === 'teacher'
                          ? ` ΓÇó Faculty ΓÇó ${m.subject || 'Subject N/A'}`
                          : ' ΓÇó College Administration'}
                      </p>
                    </div>
                    <span
                      className={`text-[11px] font-bold px-3 py-1 rounded-full uppercase ${
                        m.role === 'admin'
                          ? 'bg-orange-50 text-[#F26522] border border-orange-200'
                          : m.role === 'teacher'
                          ? 'bg-blue-50 text-[#0044CC] border border-blue-200'
                          : 'bg-slate-100 text-[#0B1F4A] border border-slate-200'
                      }`}
                    >
                      {m.role === 'admin' ? 'HEAD INCHARGE' : m.role.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'fees' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleGenerateFee}
              className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 h-fit shadow-sm"
            >
              <h2 className="text-base sm:text-lg font-extrabold text-[#0B1F4A]">
                Generate Fee Challan
              </h2>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Student</label>
                <select
                  value={feeStudentId}
                  onChange={(e) => setFeeStudentId(e.target.value)}
                  className="w-full bg-[#F8FAFC] text-slate-900 border border-slate-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                >
                  {studentsList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.full_name} ({s.batch || '1st Year'} ΓÇó Roll #{s.roll_no || 'N/A'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Month</label>
                <input
                  type="text"
                  required
                  value={feeMonth}
                  onChange={(e) => setFeeMonth(e.target.value)}
                  className="w-full bg-[#F8FAFC] text-slate-900 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Amount (Rs.)</label>
                <input
                  type="number"
                  required
                  value={feeAmount}
                  onChange={(e) => setFeeAmount(e.target.value)}
                  className="w-full bg-[#F8FAFC] text-slate-900 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                />
              </div>

              <button
                type="submit"
                disabled={creatingFee}
                className="w-full bg-[#F26522] hover:bg-[#d95516] disabled:opacity-50 text-white py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition"
              >
                {creatingFee ? 'Generating...' : 'Create Challan'}
              </button>
            </form>

            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="text-base sm:text-lg font-extrabold text-[#0B1F4A]">
                All Fee Challans ({fees.length})
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 text-xs uppercase">
                      <th className="py-3 px-3 font-bold">Student</th>
                      <th className="py-3 px-3 font-bold">Month</th>
                      <th className="py-3 px-3 font-bold">Amount</th>
                      <th className="py-3 px-3 font-bold">Status</th>
                      <th className="py-3 px-3 font-bold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm text-slate-800">
                    {fees.map((f) => (
                      <tr key={f.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-3 font-semibold text-[#0B1F4A]">
                          {f.profiles?.full_name || 'Student'}
                        </td>
                        <td className="py-3 px-3 text-slate-700">{f.month}</td>
                        <td className="py-3 px-3 font-bold text-slate-900">
                          Rs. {(f.amount || 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-3">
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
                        <td className="py-3 px-3">
                          {f.status === 'Pending' ? (
                            <button
                              type="button"
                              onClick={() => handleMarkPaid(f.id)}
                              className="bg-[#0044CC] hover:bg-[#0B1F4A] text-white px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition"
                            >
                              Mark Paid
                            </button>
                          ) : (
                            <span className="text-xs text-slate-500">Paid ({f.paid_date || 'Done'})</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'timetable' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddTimetable}
              className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 h-fit shadow-sm"
            >
              <h2 className="text-base sm:text-lg font-extrabold text-[#0B1F4A]">
                Add Timetable Slot
              </h2>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Batch</label>
                <select
                  value={ttBatch}
                  onChange={(e) => setTtBatch(e.target.value as '1st Year' | '2nd Year')}
                  className="w-full bg-[#F8FAFC] text-slate-900 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                >
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Day</label>
                <select
                  value={ttDay}
                  onChange={(e) => setTtDay(e.target.value)}
                  className="w-full bg-[#F8FAFC] text-slate-900 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                >
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Time Slot</label>
                <input
                  type="text"
                  required
                  value={ttSlot}
                  onChange={(e) => setTtSlot(e.target.value)}
                  className="w-full bg-[#F8FAFC] text-slate-900 border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                <select
                  value={ttSubject}
                  onChange={(e) => setTtSubject(e.target.value)}
                  className="w-full bg-[#F8FAFC] text-slate-900 border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                >
                  <option value="Physics">Physics</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Biology">Biology</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="English">English</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Teacher Name</label>
                <input
                  type="text"
                  required
                  value={ttTeacher}
                  onChange={(e) => setTtTeacher(e.target.value)}
                  placeholder="Prof. Name"
                  className="w-full bg-[#F8FAFC] text-slate-900 placeholder:text-slate-500 border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Room</label>
                <input
                  type="text"
                  value={ttRoom}
                  onChange={(e) => setTtRoom(e.target.value)}
                  className="w-full bg-[#F8FAFC] text-slate-900 border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                />
              </div>

              <button
                type="submit"
                disabled={creatingTt}
                className="w-full bg-[#0044CC] hover:bg-[#0B1F4A] disabled:opacity-50 text-white py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition"
              >
                {creatingTt ? 'Saving...' : 'Save Slot'}
              </button>
            </form>

            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="text-base sm:text-lg font-extrabold text-[#0B1F4A]">
                Master Class Timetable ({timetable.length})
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 text-xs uppercase">
                      <th className="py-3 px-3 font-bold">Batch</th>
                      <th className="py-3 px-3 font-bold">Day</th>
                      <th className="py-3 px-3 font-bold">Time</th>
                      <th className="py-3 px-3 font-bold">Subject</th>
                      <th className="py-3 px-3 font-bold">Teacher</th>
                      <th className="py-3 px-3 font-bold">Room</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm text-slate-800">
                    {timetable.map((slot) => (
                      <tr key={slot.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-3 font-semibold text-[#0B1F4A]">{slot.batch}</td>
                        <td className="py-3 px-3 text-slate-700">{slot.day}</td>
                        <td className="py-3 px-3 text-slate-700">{slot.time_slot}</td>
                        <td className="py-3 px-3 font-semibold text-[#0044CC]">{slot.subject}</td>
                        <td className="py-3 px-3 text-slate-700">{slot.teacher_name}</td>
                        <td className="py-3 px-3 text-slate-700">{slot.room}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'inquiries' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-base sm:text-lg font-extrabold text-[#0B1F4A]">
              Admission &amp; Contact Inquiries ({inquiries.length})
            </h2>

            {inquiries.length === 0 ? (
              <p className="text-sm text-slate-600 py-6 text-center">No inquiries submitted yet.</p>
            ) : (
              <div className="space-y-3">
                {inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#0B1F4A]">
                        {inq.full_name}{' '}
                        <span className="font-normal text-slate-600">
                          ({inq.phone} ΓÇó {inq.email})
                        </span>
                      </p>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-50 text-[#0044CC] border border-blue-200">
                        {inq.program || 'General'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">{inq.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handlePublishNotice}
              className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 h-fit shadow-sm"
            >
              <h2 className="text-base sm:text-lg font-extrabold text-[#0B1F4A] flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-[#F26522]" />
                <span>Post Campus Notice</span>
              </h2>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Notice Title</label>
                <input
                  type="text"
                  required
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  placeholder="e.g., Mid-Term Exam Schedule"
                  className="w-full bg-[#F8FAFC] text-slate-900 placeholder:text-slate-500 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Announcement</label>
                <textarea
                  rows={4}
                  required
                  value={noticeMsg}
                  onChange={(e) => setNoticeMsg(e.target.value)}
                  placeholder="Write important notice for students..."
                  className="w-full bg-[#F8FAFC] text-slate-900 placeholder:text-slate-500 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                />
              </div>

              <button
                type="submit"
                disabled={postingNotice}
                className="w-full bg-[#F26522] hover:bg-[#d95516] disabled:opacity-50 text-white py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition"
              >
                {postingNotice ? 'Publishing...' : 'Publish Notice'}
              </button>
            </form>

            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="text-base sm:text-lg font-extrabold text-[#0B1F4A]">
                Master Marks Sheet ({masterMarks.length} records)
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 text-xs uppercase">
                      <th className="py-3 px-3 font-bold">Student</th>
                      <th className="py-3 px-3 font-bold">Batch</th>
                      <th className="py-3 px-3 font-bold">Subject</th>
                      <th className="py-3 px-3 font-bold">Total (185)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm text-slate-800">
                    {masterMarks.map((m) => {
                      const total = (m.monthly_test || 0) + (m.mid_term || 0) + (m.pre_board || 0);
                      return (
                        <tr key={m.id} className="hover:bg-slate-50/80">
                          <td className="py-3 px-3 font-semibold text-[#0B1F4A]">
                            {m.profiles?.full_name || 'Student'}
                          </td>
                          <td className="py-3 px-3 text-slate-700">{m.profiles?.batch || 'ΓÇö'}</td>
                          <td className="py-3 px-3 font-semibold text-[#0044CC]">{m.subject}</td>
                          <td className="py-3 px-3 font-bold text-slate-900">{total}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}