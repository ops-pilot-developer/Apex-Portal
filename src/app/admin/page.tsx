'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  ShieldCheck,
  LogOut,
  Users,
  UserPlus,
  CreditCard,
  Clock,
  Megaphone,
  FileSpreadsheet,
  Printer,
  CheckCircle2,
  MessageSquare,
  Trash2,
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
}

interface MarkEntry {
  student_id: string;
  subject: string;
  monthly_test: number;
  mid_term: number;
  pre_board: number;
}

interface FeeRecord {
  id: string;
  student_id: string;
  month: string;
  amount: number;
  status: 'Paid' | 'Pending';
  paid_date: string | null;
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

interface AnnouncementEntry {
  id: string;
  title: string;
  message: string;
  created_at: string;
}

interface InquiryEntry {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  inquiry_type: string;
  batch: string;
  message: string | null;
  status: string;
  created_at: string;
}

export default function AdminPortalPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'fees' | 'timetable' | 'inquiries'>('overview');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const [members, setMembers] = useState<MemberRow[]>([]);
  const [marks, setMarks] = useState<MarkEntry[]>([]);
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [timetable, setTimetable] = useState<TimetableEntry[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementEntry[]>([]);
  const [inquiries, setInquiries] = useState<InquiryEntry[]>([]);

  // New User Form (Student or Teacher)
  const [newRole, setNewRole] = useState<'student' | 'teacher'>('student');
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('123456');
  const [newRollNo, setNewRollNo] = useState('');
  const [newBatch, setNewBatch] = useState<'1st Year' | '2nd Year'>('1st Year');
  const [newGroup, setNewGroup] = useState('Pre-Engineering');
  const [newSubject, setNewSubject] = useState('Physics');
  const [addingUser, setAddingUser] = useState(false);

  // Fee Form
  const [feeStudentId, setFeeStudentId] = useState('');
  const [feeMonth, setFeeMonth] = useState('December 2026');
  const [feeAmount, setFeeAmount] = useState('5500');
  const [creatingFee, setCreatingFee] = useState(false);

  // Timetable Form
  const [ttBatch, setTtBatch] = useState<'1st Year' | '2nd Year'>('1st Year');
  const [ttDay, setTtDay] = useState('Monday');
  const [ttTime, setTtTime] = useState('09:00 AM - 10:00 AM');
  const [ttSubject, setTtSubject] = useState('Physics');
  const [ttTeacher, setTtTeacher] = useState('Prof. Kamran Siddiqui');
  const [ttRoom, setTtRoom] = useState('Room 101');
  const [addingTt, setAddingTt] = useState(false);

  // Announcement Form
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [postingAnn, setPostingAnn] = useState(false);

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
      loadAdminData();
    } catch {
      router.push('/login');
    }
  }, [router]);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [memRes, marksRes, feeRes, ttRes, annRes, inqRes] = await Promise.all([
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
        supabase.from('marks').select('*'),
        supabase.from('fees').select('*').order('id', { ascending: false }),
        supabase.from('timetable').select('*'),
        supabase.from('announcements').select('*').order('created_at', { ascending: false }),
        supabase.from('inquiries').select('*').order('created_at', { ascending: false }),
      ]);

      const memList = (memRes.data || []) as MemberRow[];
      setMembers(memList);

      const firstStudent = memList.find((m) => m.role === 'student');
      if (firstStudent && !feeStudentId) {
        setFeeStudentId(firstStudent.id);
      }

      setMarks((marksRes.data || []) as MarkEntry[]);
      setFees((feeRes.data || []) as FeeRecord[]);
      setTimetable((ttRes.data || []) as TimetableEntry[]);
      setAnnouncements((annRes.data || []) as AnnouncementEntry[]);
      setInquiries((inqRes.data || []) as InquiryEntry[]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;

    setAddingUser(true);
    const payload = {
      full_name: newName.trim(),
      email: newEmail.trim(),
      password: newPassword.trim() || '123456',
      role: newRole,
      roll_no: newRole === 'student' ? newRollNo.trim() || null : null,
      batch: newRole === 'student' ? newBatch : 'Faculty',
      student_group: newRole === 'student' ? newGroup : null,
      subject: newRole === 'teacher' ? newSubject : null,
    };

    const { error } = await supabase.from('profiles').insert(payload);
    setAddingUser(false);

    if (error) {
      showNotice('Could not add user. Email might already exist.');
    } else {
      setNewName('');
      setNewEmail('');
      setNewRollNo('');
      showNotice(`${newRole === 'student' ? 'Student' : 'Teacher'} added successfully!`);
      loadAdminData();
    }
  };

  const handleCreateFee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feeStudentId || !feeMonth.trim() || !feeAmount) return;

    setCreatingFee(true);
    const { error } = await supabase.from('fees').insert({
      student_id: feeStudentId,
      month: feeMonth.trim(),
      amount: Number(feeAmount) || 0,
      status: 'Pending',
    });
    setCreatingFee(false);

    if (error) {
      showNotice('Failed to create fee challan.');
    } else {
      showNotice('Fee challan generated!');
      const { data } = await supabase.from('fees').select('*').order('id', { ascending: false });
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
      const { data } = await supabase.from('fees').select('*').order('id', { ascending: false });
      setFees((data || []) as FeeRecord[]);
    }
  };

  const handleAddTimetable = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingTt(true);

    const { error } = await supabase.from('timetable').insert({
      batch: ttBatch,
      day: ttDay,
      time_slot: ttTime.trim(),
      subject: ttSubject.trim(),
      teacher_name: ttTeacher.trim(),
      room: ttRoom.trim(),
    });

    setAddingTt(false);
    if (!error) {
      showNotice('Timetable slot added!');
      const { data } = await supabase.from('timetable').select('*');
      setTimetable((data || []) as TimetableEntry[]);
    }
  };

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annMessage.trim()) return;

    setPostingAnn(true);
    const { error } = await supabase.from('announcements').insert({
      title: annTitle.trim(),
      message: annMessage.trim(),
      target_audience: 'All',
    });
    setPostingAnn(false);

    if (!error) {
      setAnnTitle('');
      setAnnMessage('');
      showNotice('Announcement published to all portals!');
      const { data } = await supabase.from('announcements').select('*').order('created_at', { ascending: false });
      setAnnouncements((data || []) as AnnouncementEntry[]);
    }
  };

  const handleInquiryStatusChange = async (id: string, nextStatus: string) => {
    const { error } = await supabase
      .from('inquiries')
      .update({ status: nextStatus })
      .eq('id', id);

    if (!error) {
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
      );
      showNotice(`Inquiry marked as ${nextStatus}`);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    const { error } = await supabase.from('inquiries').delete().eq('id', id);
    if (!error) {
      setInquiries((prev) => prev.filter((item) => item.id !== id));
      showNotice('Inquiry deleted.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('apex_user');
    router.push('/');
  };

  if (loading || !admin) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-white flex items-center justify-center">
        <p className="text-slate-600 animate-pulse">Loading Head Incharge Portal...</p>
      </div>
    );
  }

  const studentsList = members.filter((m) => m.role === 'student');
  const teachersList = members.filter((m) => m.role === 'teacher');
  const firstYearCount = studentsList.filter((s) => s.batch === '1st Year').length;
  const secondYearCount = studentsList.filter((s) => s.batch === '2nd Year').length;
  const collectedFees = fees.filter((f) => f.status === 'Paid').reduce((sum, f) => sum + f.amount, 0);
  const newInquiriesCount = inquiries.filter((i) => i.status === 'New').length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-white">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#F26522] text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 print:hidden">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-[#F26522] p-2.5 rounded-xl">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold">Head Incharge / Admin Portal</h1>
              <p className="text-xs text-slate-600">{admin.full_name} â€¢ Complete Coaching Control</p>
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
        {/* Top Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <p className="text-xs text-slate-600">Total Students</p>
            <p className="text-3xl font-extrabold text-[#0044CC] mt-1">{studentsList.length}</p>
            <p className="text-xs text-slate-500 mt-1">
              1st Year: {firstYearCount} â€¢ 2nd Year: {secondYearCount}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <p className="text-xs text-slate-600">Faculty Teachers</p>
            <p className="text-3xl font-extrabold text-[#0044CC] mt-1">{teachersList.length}</p>
            <p className="text-xs text-slate-500 mt-1">Active teaching staff</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <p className="text-xs text-slate-600">Collected Fee</p>
            <p className="text-3xl font-extrabold text-[#F26522] mt-1">Rs. {collectedFees.toLocaleString()}</p>
            <p className="text-xs text-slate-500 mt-1">{fees.length} total challans</p>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('inquiries')}
            className="bg-white border border-slate-200 hover:border-orange-500/40 rounded-2xl p-5 text-left transition cursor-pointer"
          >
            <p className="text-xs text-slate-600">Admission Inquiries</p>
            <p className="text-3xl font-extrabold text-cyan-400 mt-1">{inquiries.length}</p>
            <p className="text-xs text-[#0044CC] mt-1">{newInquiriesCount} new pending follow-up</p>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200 print:hidden">
          {[
            { id: 'overview', label: 'Master Results & Notices', icon: FileSpreadsheet },
            { id: 'users', label: 'Students & Teachers', icon: Users },
            { id: 'fees', label: 'Fee Challans', icon: CreditCard },
            { id: 'timetable', label: 'Timetable', icon: Clock },
            { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: MessageSquare },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#F26522] text-white'
                    : 'text-slate-600 hover:text-white hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: MASTER RESULTS & ANNOUNCEMENTS */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold">Consolidated Master Result Sheet (1st & 2nd Year)</h2>
                  <p className="text-sm text-slate-600">All student marks recorded by teachers</p>
                </div>
                <button
                  onClick={() => window.print()}
                  className="bg-[#F26522] hover:bg-[#D95312] text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 print:hidden cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Sheet</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-600 text-xs uppercase">
                      <th className="py-3 px-4">Roll #</th>
                      <th className="py-3 px-4">Student</th>
                      <th className="py-3 px-4">Batch</th>
                      <th className="py-3 px-4">Subject</th>
                      <th className="py-3 px-4">Monthly</th>
                      <th className="py-3 px-4">Mid-Term</th>
                      <th className="py-3 px-4">Pre-Board</th>
                      <th className="py-3 px-4">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-sm">
                    {marks.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-6 px-4 text-slate-600 text-center">
                          No marks entered yet.
                        </td>
                      </tr>
                    ) : (
                      marks.map((m, idx) => {
                        const stu = studentsList.find((s) => s.id === m.student_id);
                        const total = (m.monthly_test || 0) + (m.mid_term || 0) + (m.pre_board || 0);
                        return (
                          <tr key={`${m.student_id}-${m.subject}-${idx}`}>
                            <td className="py-3 px-4 font-mono">{stu?.roll_no || 'â€”'}</td>
                            <td className="py-3 px-4 font-semibold">{stu?.full_name || 'Student'}</td>
                            <td className="py-3 px-4">{stu?.batch || 'â€”'}</td>
                            <td className="py-3 px-4 text-[#0044CC]">{m.subject}</td>
                            <td className="py-3 px-4">{m.monthly_test}</td>
                            <td className="py-3 px-4">{m.mid_term}</td>
                            <td className="py-3 px-4">{m.pre_board}</td>
                            <td className="py-3 px-4 font-bold text-[#F26522]">{total}</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Post Announcement */}
            <form
              onSubmit={handlePostAnnouncement}
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 print:hidden"
            >
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-[#F26522]" />
                <span>Broadcast Campus Announcement</span>
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="Notice Title (e.g., Mid-Term Schedule)"
                  className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
                />
                <input
                  type="text"
                  required
                  value={annMessage}
                  onChange={(e) => setAnnMessage(e.target.value)}
                  placeholder="Announcement message for students & faculty..."
                  className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={postingAnn}
                className="bg-[#F26522] hover:bg-[#D95312] text-white px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
              >
                {postingAnn ? 'Publishing...' : 'Publish Notice'}
              </button>
            </form>
          </div>
        )}

        {/* TAB 2: ADD & VIEW STUDENTS / TEACHERS */}
        {activeTab === 'users' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <form
              onSubmit={handleAddUser}
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 h-fit"
            >
              <h2 className="text-lg font-bold flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#F26522]" />
                <span>Enroll Student / Appoint Teacher</span>
              </h2>

              <div className="grid grid-cols-2 gap-2 bg-[#F8FAFC] p-1 rounded-xl border border-slate-200">
                {(['student', 'teacher'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setNewRole(r)}
                    className={`py-2 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      newRole === r ? 'bg-[#F26522] text-white' : 'text-slate-600'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>

              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Full Name"
                className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
              />

              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="Login Email"
                  className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
                <input
                  type="text"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Password"
                  className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              {newRole === 'student' ? (
                <div className="grid sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={newRollNo}
                    onChange={(e) => setNewRollNo(e.target.value)}
                    placeholder="Roll # (e.g. 105)"
                    className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                  <select
                    value={newBatch}
                    onChange={(e) => setNewBatch(e.target.value as '1st Year' | '2nd Year')}
                    className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-3 py-2.5 text-sm"
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                  </select>
                  <select
                    value={newGroup}
                    onChange={(e) => setNewGroup(e.target.value)}
                    className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-3 py-2.5 text-sm"
                  >
                    <option value="Pre-Engineering">Pre-Engineering</option>
                    <option value="Pre-Medical">Pre-Medical</option>
                    <option value="ICS">ICS</option>
                    <option value="I.Com">I.Com</option>
                  </select>
                </div>
              ) : (
                <input
                  type="text"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="Subject (e.g. Physics, Mathematics)"
                  className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
              )}

              <button
                type="submit"
                disabled={addingUser}
                className="w-full bg-[#F26522] hover:bg-[#D95312] text-white py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
              >
                {addingUser ? 'Saving...' : `Add ${newRole === 'student' ? 'Student' : 'Teacher'}`}
              </button>
            </form>

            {/* Directory */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <h2 className="text-lg font-bold">Registered Users ({members.length})</h2>
              <div className="divide-y divide-slate-800 max-h-[420px] overflow-y-auto">
                {members.map((m) => (
                  <div key={m.id} className="py-3 flex items-center justify-between gap-2 text-sm">
                    <div>
                      <p className="font-semibold">{m.full_name}</p>
                      <p className="text-xs text-slate-600">
                        {m.email} â€¢ {m.batch || ''} {m.roll_no ? `â€¢ Roll #${m.roll_no}` : ''} {m.subject ? `â€¢ ${m.subject}` : ''}
                      </p>
                    </div>
                    <span className="text-xs uppercase px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                      {m.role === 'admin' ? 'Head Incharge' : m.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: FEE CHALLANS */}
        {activeTab === 'fees' && (
          <div className="grid lg:grid-cols-3 gap-6">
            <form
              onSubmit={handleCreateFee}
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 h-fit"
            >
              <h2 className="text-lg font-bold">Generate Fee Challan</h2>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Student</label>
                <select
                  value={feeStudentId}
                  onChange={(e) => setFeeStudentId(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-3 py-2.5 text-sm"
                >
                  {studentsList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.full_name} ({s.batch} â€¢ Roll #{s.roll_no || 'â€”'})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Month</label>
                <input
                  type="text"
                  required
                  value={feeMonth}
                  onChange={(e) => setFeeMonth(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Amount (PKR)</label>
                <input
                  type="number"
                  required
                  value={feeAmount}
                  onChange={(e) => setFeeAmount(e.target.value)}
                  className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={creatingFee}
                className="w-full bg-[#F26522] hover:bg-[#D95312] text-white py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
              >
                {creatingFee ? 'Generating...' : 'Create Challan'}
              </button>
            </form>

            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-bold">All Fee Challans</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-600 text-xs uppercase">
                      <th className="py-3 px-3">Student</th>
                      <th className="py-3 px-3">Month</th>
                      <th className="py-3 px-3">Amount</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {fees.map((f) => {
                      const stu = studentsList.find((s) => s.id === f.student_id);
                      return (
                        <tr key={f.id}>
                          <td className="py-3 px-3 font-medium">{stu?.full_name || 'Student'}</td>
                          <td className="py-3 px-3">{f.month}</td>
                          <td className="py-3 px-3 font-bold">Rs. {f.amount.toLocaleString()}</td>
                          <td className="py-3 px-3">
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
                          <td className="py-3 px-3">
                            {f.status === 'Pending' ? (
                              <button
                                onClick={() => handleMarkPaid(f.id)}
                                className="bg-[#0044CC] hover:bg-[#003399] text-white px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer"
                              >
                                Mark Paid
                              </button>
                            ) : (
                              <span className="text-xs text-slate-500">{f.paid_date || 'Cleared'}</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: TIMETABLE */}
        {activeTab === 'timetable' && (
          <div className="grid lg:grid-cols-3 gap-6">
            <form
              onSubmit={handleAddTimetable}
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 h-fit"
            >
              <h2 className="text-lg font-bold">Add Timetable Slot</h2>
              <select
                value={ttBatch}
                onChange={(e) => setTtBatch(e.target.value as '1st Year' | '2nd Year')}
                className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-3 py-2.5 text-sm"
              >
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
              </select>
              <select
                value={ttDay}
                onChange={(e) => setTtDay(e.target.value)}
                className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-3 py-2.5 text-sm"
              >
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={ttTime}
                onChange={(e) => setTtTime(e.target.value)}
                placeholder="Time Slot"
                className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                value={ttSubject}
                onChange={(e) => setTtSubject(e.target.value)}
                placeholder="Subject"
                className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                value={ttTeacher}
                onChange={(e) => setTtTeacher(e.target.value)}
                placeholder="Teacher Name"
                className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                value={ttRoom}
                onChange={(e) => setTtRoom(e.target.value)}
                placeholder="Room"
                className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={addingTt}
                className="w-full bg-[#F26522] hover:bg-[#D95312] text-white py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
              >
                {addingTt ? 'Adding...' : 'Add Slot'}
              </button>
            </form>

            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-bold">Scheduled Classes ({timetable.length})</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-600 text-xs uppercase">
                      <th className="py-3 px-3">Batch</th>
                      <th className="py-3 px-3">Day</th>
                      <th className="py-3 px-3">Time</th>
                      <th className="py-3 px-3">Subject</th>
                      <th className="py-3 px-3">Teacher</th>
                      <th className="py-3 px-3">Room</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {timetable.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-6 px-3 text-slate-600 text-center">
                          No timetable slots scheduled yet.
                        </td>
                      </tr>
                    ) : (
                      timetable.map((slot) => (
                        <tr key={slot.id}>
                          <td className="py-3 px-3 font-medium text-[#0044CC]">{slot.batch}</td>
                          <td className="py-3 px-3">{slot.day}</td>
                          <td className="py-3 px-3 font-mono text-xs">{slot.time_slot}</td>
                          <td className="py-3 px-3 font-semibold">{slot.subject}</td>
                          <td className="py-3 px-3 text-slate-700">{slot.teacher_name}</td>
                          <td className="py-3 px-3 text-slate-600">{slot.room}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: ADMISSION & CONTACT INQUIRIES */}
        {activeTab === 'inquiries' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">Admission & Contact Inquiries</h2>
                <p className="text-xs text-slate-600">
                  Submissions received from the Contact Us page
                </p>
              </div>
              <button
                type="button"
                onClick={loadAdminData}
                className="bg-slate-100 hover:bg-slate-700 text-xs font-semibold px-4 py-2 rounded-xl text-slate-800 cursor-pointer"
              >
                Refresh List
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600 text-xs uppercase">
                    <th className="py-3 px-3">Name & Contact</th>
                    <th className="py-3 px-3">Batch / Group</th>
                    <th className="py-3 px-3">Purpose & Message</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {inquiries.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 px-3 text-slate-600 text-center">
                        No inquiries submitted yet.
                      </td>
                    </tr>
                  ) : (
                    inquiries.map((inq) => (
                      <tr key={inq.id} className="hover:bg-[#F8FAFC]/40">
                        <td className="py-3.5 px-3">
                          <p className="font-semibold  text-slate-800">{inq.full_name}</p>
                          <p className="text-xs text-[#0044CC]">{inq.phone}</p>
                          {inq.email && <p className="text-xs text-slate-600">{inq.email}</p>}
                        </td>
                        <td className="py-3.5 px-3 text-xs text-slate-700">{inq.batch}</td>
                        <td className="py-3.5 px-3">
                          <span className="inline-block text-xs font-medium text-blue-300 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full mb-1">
                            {inq.inquiry_type}
                          </span>
                          <p className="text-xs text-slate-600 max-w-xs">{inq.message || 'â€”'}</p>
                        </td>
                        <td className="py-3.5 px-3">
                          <select
                            value={inq.status || 'New'}
                            onChange={(e) => handleInquiryStatusChange(inq.id, e.target.value)}
                            className="bg-[#F8FAFC] border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
                          >
                            <option value="New">New</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Enrolled">Enrolled</option>
                          </select>
                        </td>
                        <td className="py-3.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteInquiry(inq.id)}
                            className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300 bg-red-500/10 border border-red-500/20 px-3 py-1.5 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}




