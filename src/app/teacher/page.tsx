'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  LogOut,
  ClipboardCheck,
  CalendarCheck,
  PlusCircle,
  Save,
  CheckCircle2,
  Award,
} from 'lucide-react';

interface TeacherProfile {
  id: string;
  full_name: string;
  email: string;
  role: string;
  subject: string | null;
}

interface StudentRow {
  id: string;
  full_name: string;
  roll_no: string | null;
  batch: string | null;
  student_group: string | null;
}

interface MarkRecord {
  student_id: string;
  subject: string;
  monthly_test: number;
  mid_term: number;
  pre_board: number;
}

interface AssignmentItem {
  id: string;
  title: string;
  subject: string;
  batch: string;
  due_date: string;
  instructions: string;
}

interface SubmissionItem {
  id: string;
  assignment_id: string;
  student_id: string;
  answer_text: string;
  grade: string;
}

export default function TeacherPortalPage() {
  const router = useRouter();
  const [teacher, setTeacher] = useState<TeacherProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'marks' | 'attendance' | 'assignments'>('marks');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const [students, setStudents] = useState<StudentRow[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<'1st Year' | '2nd Year'>('1st Year');
  const [subject, setSubject] = useState('Physics');

  const [marksDraft, setMarksDraft] = useState<{
    [studentId: string]: { monthly_test: number; mid_term: number; pre_board: number };
  }>({});
  const [savingStudentId, setSavingStudentId] = useState<string | null>(null);

  const [attDate, setAttDate] = useState<string>('');
  const [attStatusMap, setAttStatusMap] = useState<{ [studentId: string]: 'Present' | 'Absent' }>({});
  const [savingAtt, setSavingAtt] = useState(false);

  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [newInstructions, setNewInstructions] = useState('');
  const [creatingAssign, setCreatingAssign] = useState(false);
  const [gradeDraft, setGradeDraft] = useState<{ [subId: string]: string }>({});

  const showNotice = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  useEffect(() => {
    setAttDate(new Date().toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('apex_user');
    if (!saved) {
      router.push('/login');
      return;
    }

    try {
      const parsed: TeacherProfile = JSON.parse(saved);
      if (parsed.role !== 'teacher') {
        router.push('/login');
        return;
      }

      setTeacher(parsed);
      if (parsed.subject) setSubject(parsed.subject);
      loadInitialData();
    } catch {
      router.push('/login');
    }
  }, [router]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [stuRes, assignRes, subRes] = await Promise.all([
        supabase
          .from('profiles')
          .select('id, full_name, roll_no, batch, student_group')
          .eq('role', 'student')
          .order('roll_no', { ascending: true }),
        supabase.from('assignments').select('*').order('created_at', { ascending: false }),
        supabase.from('submissions').select('*'),
      ]);

      const stuList = stuRes.data || [];
      setStudents(stuList);

      const initialAtt: { [id: string]: 'Present' | 'Absent' } = {};
      stuList.forEach((s: StudentRow) => {
        initialAtt[s.id] = 'Present';
      });
      setAttStatusMap(initialAtt);

      setAssignments(assignRes.data || []);
      setSubmissions(subRes.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchMarksForSubject = async () => {
      if (!subject) return;
      const { data } = await supabase.from('marks').select('*').eq('subject', subject);
      const map: { [studentId: string]: { monthly_test: number; mid_term: number; pre_board: number } } = {};

      students.forEach((s) => {
        const found = (data || []).find((m: MarkRecord) => m.student_id === s.id);
        map[s.id] = {
          monthly_test: found ? found.monthly_test : 0,
          mid_term: found ? found.mid_term : 0,
          pre_board: found ? found.pre_board : 0,
        };
      });
      setMarksDraft(map);
    };

    if (students.length > 0) {
      fetchMarksForSubject();
    }
  }, [subject, selectedBatch, students]);

  const handleSaveMark = async (studentId: string) => {
    if (!teacher) return;
    const draft = marksDraft[studentId] || { monthly_test: 0, mid_term: 0, pre_board: 0 };
    setSavingStudentId(studentId);

    const { error } = await supabase.from('marks').upsert(
      {
        student_id: studentId,
        subject: subject.trim(),
        monthly_test: Number(draft.monthly_test) || 0,
        mid_term: Number(draft.mid_term) || 0,
        pre_board: Number(draft.pre_board) || 0,
        updated_by: teacher.id,
      },
      { onConflict: 'student_id,subject' }
    );

    setSavingStudentId(null);
    if (error) {
      showNotice('Error saving marks. Check database.');
    } else {
      showNotice(`Marks saved for ${subject}!`);
    }
  };

  const handleSaveAttendance = async () => {
    const batchStudents = students.filter((s) => s.batch === selectedBatch);
    if (batchStudents.length === 0) {
      showNotice(`No students found in ${selectedBatch}.`);
      return;
    }

    const effectiveDate = attDate || new Date().toISOString().split('T')[0];
    setSavingAtt(true);
    const rows = batchStudents.map((s) => ({
      student_id: s.id,
      subject: subject.trim(),
      date: effectiveDate,
      status: attStatusMap[s.id] || 'Present',
    }));

    const { error } = await supabase
      .from('attendance')
      .upsert(rows, { onConflict: 'student_id,subject,date' });

    setSavingAtt(false);
    if (error) {
      showNotice('Could not save attendance.');
    } else {
      showNotice(`Attendance saved for ${selectedBatch} (${effectiveDate})!`);
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacher || !newTitle.trim() || !newDueDate) return;

    setCreatingAssign(true);
    const { error } = await supabase.from('assignments').insert({
      title: newTitle.trim(),
      subject: subject.trim(),
      batch: selectedBatch,
      due_date: newDueDate,
      instructions: newInstructions.trim(),
      created_by: teacher.id,
    });
    setCreatingAssign(false);

    if (error) {
      showNotice('Failed to post assignment.');
    } else {
      setNewTitle('');
      setNewDueDate('');
      setNewInstructions('');
      showNotice('Assignment published to students!');
      const { data } = await supabase.from('assignments').select('*').order('created_at', { ascending: false });
      setAssignments(data || []);
    }
  };

  const handleSaveGrade = async (submissionId: string) => {
    const gradeVal = (gradeDraft[submissionId] || '').trim();
    if (!gradeVal) return;

    const { error } = await supabase
      .from('submissions')
      .update({ grade: gradeVal })
      .eq('id', submissionId);

    if (!error) {
      showNotice('Grade updated!');
      const { data } = await supabase.from('submissions').select('*');
      setSubmissions(data || []);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('apex_user');
    router.push('/login');
  };

  if (loading || !teacher) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-[#0B1F4A]">
        <div className="flex items-center gap-3 bg-white border border-slate-200 px-5 py-3.5 rounded-2xl shadow-sm">
          <span className="w-3 h-3 rounded-full bg-[#0044CC] animate-ping" />
          <span className="text-sm font-semibold">Loading Teacher Portal...</span>
        </div>
      </div>
    );
  }

  const filteredStudents = students.filter((s) => s.batch === selectedBatch);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-[#0044CC] px-4 py-3 text-sm font-semibold text-white shadow-lg">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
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
                <h1 className="text-base sm:text-lg font-extrabold text-[#0B1F4A]">
                  Teacher Portal
                </h1>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#0044CC]/10 text-[#0044CC]">
                  E-Complex College
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {teacher.full_name} • Primary Subject: {teacher.subject || 'All Subjects'}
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

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Batch & Subject Controls */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-bold uppercase text-slate-500 mr-1">Batch:</span>
            {(['1st Year', '2nd Year'] as const).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setSelectedBatch(b)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  selectedBatch === b
                    ? 'bg-[#0044CC] text-white shadow-sm'
                    : 'bg-[#F8FAFC] text-slate-700 border border-slate-300 hover:bg-slate-100 hover:text-[#0B1F4A]'
                }`}
              >
                {b}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <label htmlFor="subject-select" className="text-xs font-bold uppercase text-slate-500">
              Subject:
            </label>
            <select
              id="subject-select"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="bg-[#F8FAFC] text-slate-900 border border-slate-300 rounded-xl px-4 py-2 text-sm font-semibold focus:outline-none focus:bg-white focus:border-[#0044CC]"
            >
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Biology">Biology</option>
              <option value="Computer Science">Computer Science</option>
              <option value="English">English</option>
            </select>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white border border-slate-200 rounded-2xl p-2 flex flex-wrap gap-2 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveTab('marks')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
              activeTab === 'marks'
                ? 'bg-[#0044CC] text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-100 hover:text-[#0B1F4A]'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>Enter / Edit Marks</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('attendance')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
              activeTab === 'attendance'
                ? 'bg-[#0044CC] text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-100 hover:text-[#0B1F4A]'
            }`}
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Mark Attendance</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('assignments')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
              activeTab === 'assignments'
                ? 'bg-[#F26522] text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-100 hover:text-[#0B1F4A]'
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span>Assignments &amp; Grading</span>
          </button>
        </div>

        {/* TAB 1: MARKS ENTRY */}
        {activeTab === 'marks' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
            <div className="border-b border-slate-200 pb-4">
              <h2 className="text-lg font-extrabold text-[#0B1F4A]">
                Marks Entry — {selectedBatch} ({subject})
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Enter marks and click Save. Students will see updated scores immediately in their portal.
              </p>
            </div>

            {filteredStudents.length === 0 ? (
              <p className="text-sm text-slate-600 py-6 text-center">
                No students enrolled in {selectedBatch} yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 text-xs uppercase">
                      <th className="py-3 px-3 font-bold">Roll #</th>
                      <th className="py-3 px-3 font-bold">Student Name</th>
                      <th className="py-3 px-3 font-bold">Monthly (35)</th>
                      <th className="py-3 px-3 font-bold">Mid-Term (50)</th>
                      <th className="py-3 px-3 font-bold">Pre-Board (100)</th>
                      <th className="py-3 px-3 font-bold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm text-slate-800">
                    {filteredStudents.map((stu) => {
                      const d = marksDraft[stu.id] || { monthly_test: 0, mid_term: 0, pre_board: 0 };
                      return (
                        <tr key={stu.id} className="hover:bg-slate-50/80">
                          <td className="py-3 px-3 font-bold text-[#0044CC]">
                            {stu.roll_no || '—'}
                          </td>
                          <td className="py-3 px-3">
                            <p className="font-semibold text-[#0B1F4A]">{stu.full_name}</p>
                            <p className="text-xs text-slate-500">{stu.student_group || 'General'}</p>
                          </td>
                          <td className="py-3 px-3">
                            <input
                              type="number"
                              min={0}
                              max={35}
                              value={d.monthly_test}
                              onChange={(e) =>
                                setMarksDraft((prev) => ({
                                  ...prev,
                                  [stu.id]: { ...d, monthly_test: Number(e.target.value) },
                                }))
                              }
                              className="w-20 bg-[#F8FAFC] text-slate-900 border border-slate-300 rounded-lg px-2.5 py-1.5 font-medium focus:outline-none focus:bg-white focus:border-[#0044CC]"
                            />
                          </td>
                          <td className="py-3 px-3">
                            <input
                              type="number"
                              min={0}
                              max={50}
                              value={d.mid_term}
                              onChange={(e) =>
                                setMarksDraft((prev) => ({
                                  ...prev,
                                  [stu.id]: { ...d, mid_term: Number(e.target.value) },
                                }))
                              }
                              className="w-20 bg-[#F8FAFC] text-slate-900 border border-slate-300 rounded-lg px-2.5 py-1.5 font-medium focus:outline-none focus:bg-white focus:border-[#0044CC]"
                            />
                          </td>
                          <td className="py-3 px-3">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={d.pre_board}
                              onChange={(e) =>
                                setMarksDraft((prev) => ({
                                  ...prev,
                                  [stu.id]: { ...d, pre_board: Number(e.target.value) },
                                }))
                              }
                              className="w-24 bg-[#F8FAFC] text-slate-900 border border-slate-300 rounded-lg px-2.5 py-1.5 font-medium focus:outline-none focus:bg-white focus:border-[#0044CC]"
                            />
                          </td>
                          <td className="py-3 px-3">
                            <button
                              type="button"
                              onClick={() => handleSaveMark(stu.id)}
                              disabled={savingStudentId === stu.id}
                              className="bg-[#0044CC] hover:bg-[#0B1F4A] disabled:opacity-50 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition"
                            >
                              <Save className="w-3.5 h-3.5" />
                              <span>{savingStudentId === stu.id ? 'Saving...' : 'Save'}</span>
                            </button>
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
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#0B1F4A]">
                  Attendance — {selectedBatch} ({subject})
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  Select class date and mark Present or Absent for each student.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="date"
                  value={attDate}
                  onChange={(e) => setAttDate(e.target.value)}
                  className="bg-[#F8FAFC] text-slate-900 border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-medium focus:outline-none focus:bg-white focus:border-[#0044CC]"
                />
                <button
                  type="button"
                  onClick={handleSaveAttendance}
                  disabled={savingAtt}
                  className="bg-[#0044CC] hover:bg-[#0B1F4A] disabled:opacity-50 text-white px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition"
                >
                  {savingAtt ? 'Saving...' : 'Save Attendance'}
                </button>
              </div>
            </div>

            {filteredStudents.length === 0 ? (
              <p className="text-sm text-slate-600 py-6 text-center">
                No students enrolled in {selectedBatch} yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-200">
                {filteredStudents.map((stu) => {
                  const status = attStatusMap[stu.id] || 'Present';
                  return (
                    <div
                      key={stu.id}
                      className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#0B1F4A]">
                          {stu.full_name}{' '}
                          <span className="font-normal text-slate-500">
                            (Roll #{stu.roll_no || '—'} • {stu.student_group || 'General'})
                          </span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setAttStatusMap((prev) => ({ ...prev, [stu.id]: 'Present' }))}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                            status === 'Present'
                              ? 'bg-[#0044CC] text-white shadow-sm'
                              : 'bg-[#F8FAFC] text-slate-700 border border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          Present
                        </button>
                        <button
                          type="button"
                          onClick={() => setAttStatusMap((prev) => ({ ...prev, [stu.id]: 'Absent' }))}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                            status === 'Absent'
                              ? 'bg-[#F26522] text-white shadow-sm'
                              : 'bg-[#F8FAFC] text-slate-700 border border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          Absent
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: ASSIGNMENTS & GRADING */}
        {activeTab === 'assignments' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Create Assignment */}
            <form
              onSubmit={handleCreateAssignment}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 h-fit shadow-sm"
            >
              <h2 className="text-base sm:text-lg font-extrabold text-[#0B1F4A]">
                Post New Assignment ({selectedBatch} • {subject})
              </h2>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Assignment Title
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Chapter 4 Numericals Sheet"
                  className="w-full bg-[#F8FAFC] text-slate-900 placeholder:text-slate-500 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Due Date
                </label>
                <input
                  type="date"
                  required
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="w-full bg-[#F8FAFC] text-slate-900 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Instructions
                </label>
                <textarea
                  rows={3}
                  value={newInstructions}
                  onChange={(e) => setNewInstructions(e.target.value)}
                  placeholder="Write details or submission guidelines..."
                  className="w-full bg-[#F8FAFC] text-slate-900 placeholder:text-slate-500 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#0044CC]"
                />
              </div>

              <button
                type="submit"
                disabled={creatingAssign}
                className="w-full bg-[#F26522] hover:bg-[#d95516] disabled:opacity-50 text-white py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition"
              >
                {creatingAssign ? 'Publishing...' : 'Publish Assignment'}
              </button>
            </form>

            {/* Submissions & Grading */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
              <h2 className="text-base sm:text-lg font-extrabold text-[#0B1F4A] flex items-center gap-2">
                <Award className="w-5 h-5 text-[#0044CC]" />
                <span>Student Submissions ({submissions.length})</span>
              </h2>

              {submissions.length === 0 ? (
                <p className="text-sm text-slate-600 py-6 text-center">
                  No student submissions received yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {submissions.map((sub) => {
                    const stu = students.find((s) => s.id === sub.student_id);
                    const assign = assignments.find((a) => a.id === sub.assignment_id);
                    return (
                      <div
                        key={sub.id}
                        className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-bold text-[#0B1F4A]">
                              {stu?.full_name || 'Student'}{' '}
                              <span className="font-normal text-slate-500">
                                ({stu?.batch || 'Batch N/A'})
                              </span>
                            </p>
                            {assign && (
                              <p className="text-xs font-semibold text-[#0044CC]">
                                {assign.subject} — {assign.title}
                              </p>
                            )}
                          </div>
                          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-50 text-[#0044CC] border border-blue-200">
                            {sub.grade || 'Submitted'}
                          </span>
                        </div>

                        <p className="text-sm text-slate-700 bg-white border border-slate-200 rounded-lg p-3 whitespace-pre-wrap">
                          {sub.answer_text}
                        </p>

                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="text"
                            placeholder="Grade e.g. A+ or 18/20"
                            value={gradeDraft[sub.id] ?? ''}
                            onChange={(e) =>
                              setGradeDraft((prev) => ({ ...prev, [sub.id]: e.target.value }))
                            }
                            className="flex-1 bg-white text-slate-900 placeholder:text-slate-500 border border-slate-300 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-[#0044CC]"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveGrade(sub.id)}
                            className="bg-[#0044CC] hover:bg-[#0B1F4A] text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition"
                          >
                            Grade
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}