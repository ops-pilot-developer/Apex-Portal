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
  const digits = String(raw ?? '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('92')) return digits;
  if (digits.startsWith('0')) return `92${digits.slice(1)}`;
  if (digits.length === 10 && digits.startsWith('3')) return `92${digits}`;
  return digits;
}

export default normalizeWhatsAppPhone;
