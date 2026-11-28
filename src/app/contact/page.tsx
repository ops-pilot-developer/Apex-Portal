'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { supabase } from '@/lib/supabase';
import {
  GraduationCap,
  Lock,
  Menu,
  X,
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  CheckCircle2,
  MessageSquare,
  Sparkles,
  ChevronDown,
  Building2,
  Headphones,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

export default function ContactUsPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Inquiry Form State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [batch, setBatch] = useState('1st Year — Pre-Engineering');
  const [inquiryType, setInquiryType] = useState('New Admission (2026–27)');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;

    setSubmitting(true);
    setSubmitError('');

    try {
      const { error: dbError } = await supabase.from('inquiries').insert([
        {
          full_name: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          inquiry_type: inquiryType,
          batch,
          message: message.trim(),
        },
      ]);

      if (dbError) {
        setSubmitError(`Could not submit inquiry: ${dbError.message}`);
        setSubmitting(false);
        return;
      }

      setSubmitted(true);
      setFullName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown connection error';
      setSubmitError(`Connection error: ${msg}`);
    } finally {
      setSubmitting(false);
    }
  };

  const faqs = [
    {
      q: '1st Year aur 2nd Year ke naye batches kab se start ho rahe hain?',
      a: 'Naye Intermediate batches (Pre-Engineering, Pre-Medical, aur ICS) ke liye admissions open hain. Morning aur Evening dono shifts available hain — exact timetable ke liye admission desk par visit karein.',
    },
    {
      q: 'Kya admission se pehle free trial / demo classes available hain?',
      a: 'Ji haan! Har naye student ko 3 days ki free orientation aur demo classes di jati hain taake woh faculty ka teaching style aur classroom environment khud dekh sakein.',
    },
    {
      q: 'Student aur Parent ko Digital Portal ka login kaise milta hai?',
      a: 'Admission confirm hote hi Head Incharge office se har student ko apna Roll Number, official portal email, aur password issue kar diya jata hai jisse marks, attendance, aur assignments live track hote hain.',
    },
    {
      q: 'Weekly tests aur Pre-Board exams ka schedule kya hota hai?',
      a: 'Har hafte chapter-wise test hota hai, jiske baad Monthly Test, Mid-Term, aur Board exams se pehle complete Pre-Board Grand Test Series li jati hai.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-white flex flex-col">
      <Navbar />

      {/* HERO BANNER */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white/50">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(79,70,229,0.22),_transparent_55%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.12),_transparent_50%)] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24 relative grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-300 bg-blue-50 border border-blue-200 px-3.5 py-1.5 rounded-full">
              <Sparkles className="w-4 h-4 text-[#0044CC]" />
              <span>We Are Here to Guide Your Academic Journey</span>
            </div>
            <h2 className="text-4xl sm:text-5xl font-extrabold leading-tight">
              Get in Touch with <span className="text-[#0044CC]">E-Complex College</span> Admission Desk.
            </h2>
            <p className="text-slate-700 text-lg leading-relaxed max-w-2xl">
              Have questions about 1st Year & 2nd Year admissions, batch timings, fee structure, or Student Portal access? Reach out directly or visit our Gulshan-e-Iqbal campus.
            </p>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-50 border border-blue-200 p-2.5 rounded-xl">
                <Headphones className="w-6 h-6 text-[#0044CC]" />
              </div>
              <div>
                <p className="text-sm font-bold">Fast Counselor Response</p>
                <p className="text-xs text-slate-600">Average reply time under 2 hours</p>
              </div>
            </div>
            <div className="border-t border-slate-200 pt-4 space-y-2 text-xs text-slate-700">
              <p className="flex items-center justify-between">
                <span className="text-slate-600">Admission Helpline:</span>
                <span className="font-semibold text-[#0044CC]">+92 300 8245910</span>
              </p>
              <p className="flex items-center justify-between">
                <span className="text-slate-600">Landline Desk:</span>
                <span className="font-semibold">021-34829104</span>
              </p>
              <p className="flex items-center justify-between">
                <span className="text-slate-600">Walk-in Counseling:</span>
                <span className="font-semibold text-[#0044CC]">2:00 PM – 9:00 PM</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4 QUICK CONTACT ICON BOXES */}
      <section className="max-w-7xl mx-auto w-full px-6 -mt-8 relative z-10">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white border border-slate-200 hover:border-blue-500/40 rounded-2xl p-6 shadow-xl transition space-y-3">
            <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center">
              <MapPin className="w-6 h-6 text-[#0044CC]" />
            </div>
            <h3 className="font-bold text-base">Main Campus</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Block 13-D, Main University Road, Near NED Gate, Gulshan-e-Iqbal, Karachi
            </p>
          </div>

          <div className="bg-white border border-slate-200 hover:border-blue-500/40 rounded-2xl p-6 shadow-xl transition space-y-3">
            <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center">
              <Phone className="w-6 h-6 text-[#0044CC]" />
            </div>
            <h3 className="font-bold text-base">Phone & WhatsApp</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              +92 300 8245910
              <br />
              021-34829104 (Admin Office)
            </p>
          </div>

          <div className="bg-white border border-slate-200 hover:border-orange-500/40 rounded-2xl p-6 shadow-xl transition space-y-3">
            <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center">
              <Mail className="w-6 h-6 text-[#F26522]" />
            </div>
            <h3 className="font-bold text-base">Email Support</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              admissions@ecomplexcollege.edu.pk
              <br />
              portal@ecomplexcollege.edu.pk
            </p>
          </div>

          <div className="bg-white border border-slate-200 hover:border-sky-500/40 rounded-2xl p-6 shadow-xl transition space-y-3">
            <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center">
              <Clock className="w-6 h-6 text-sky-400" />
            </div>
            <h3 className="font-bold text-base">Campus Timings</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Monday – Saturday: 2:00 PM – 9:00 PM
              <br />
              Sunday: Weekly Grand Test Series
            </p>
          </div>
        </div>
      </section>

      {/* MAIN CONTACT FORM + CAMPUS LOCATION CARD */}
      <section className="max-w-7xl mx-auto w-full px-6 py-20">
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* Left: Admission & Inquiry Form (7 cols) */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 shadow-2xl">
            <div className="flex items-center gap-2 text-[#0044CC] text-xs font-semibold uppercase tracking-wider mb-2">
              <MessageSquare className="w-4 h-4" />
              <span>Direct Inquiry Form</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold mb-2">
              Request Callback or Admission Details
            </h3>
            <p className="text-sm text-slate-600 mb-7">
              Complete the form below and our academic advisor will call or WhatsApp you with batch timings and fee details.
            </p>

            {submitted ? (
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-blue-500/20 border border-blue-200 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8 text-[#0044CC]" />
                </div>
                <h4 className="text-xl font-bold  text-slate-900">Inquiry Submitted Successfully!</h4>
                <p className="text-sm text-slate-700 max-w-md mx-auto">
                  Thank you for contacting E-Complex College. Your inquiry has been saved and our admission counselor will reach out shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="bg-white hover:bg-slate-100 border border-slate-300 text-xs font-semibold px-5 py-2.5 rounded-xl text-slate-800 cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-700 mb-1.5">Student / Parent Name *</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Muhammad Ahmed"
                      className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-slate-700 mb-1.5">Phone / WhatsApp *</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g., 0300-1234567"
                      className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-700 mb-1.5">Email (Optional)</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="parent@example.com"
                      className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-slate-700 mb-1.5">Inquiry Purpose</label>
                    <select
                      value={inquiryType}
                      onChange={(e) => setInquiryType(e.target.value)}
                      className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500"
                    >
                      <option value="New Admission (2026–27)">New Admission (2026–27)</option>
                      <option value="3-Day Free Demo Classes">3-Day Free Demo Classes</option>
                      <option value="Fee Structure & Scholarship">Fee Structure & Scholarship</option>
                      <option value="Student / Parent Portal Help">Student / Parent Portal Help</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-slate-700 mb-1.5">Select Class & Group</label>
                  <select
                    value={batch}
                    onChange={(e) => setBatch(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500"
                  >
                    <option value="1st Year — Pre-Engineering">1st Year — Pre-Engineering</option>
                    <option value="1st Year — Pre-Medical">1st Year — Pre-Medical</option>
                    <option value="1st Year — Computer Science (ICS)">1st Year — Computer Science (ICS)</option>
                    <option value="2nd Year — Pre-Engineering">2nd Year — Pre-Engineering</option>
                    <option value="2nd Year — Pre-Medical">2nd Year — Pre-Medical</option>
                    <option value="2nd Year — Computer Science (ICS)">2nd Year — Computer Science (ICS)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-slate-700 mb-1.5">Your Message or Question</label>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your question about timings, subjects, or admission test..."
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>

                {submitError && (
                  <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl">
                    {submitError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto bg-[#0044CC] hover:bg-[#003399] disabled:opacity-50 text-white font-semibold px-7 py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 transition cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Sending Inquiry...' : 'Send Inquiry Now'}</span>
                </button>
              </form>
            )}
          </div>

          {/* Right: Campus Map Visual + Portal Help Box (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Campus Location Card */}
            <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden">
              <div className="h-56 bg-gradient-to-br from-blue-950 via-slate-900 to-blue-950 relative flex items-center justify-center p-6 border-b border-slate-200">
                <div className="text-center space-y-2.5">
                  <div className="w-14 h-14 rounded-2xl bg-[#0044CC]/20 border border-blue-500/40 flex items-center justify-center mx-auto">
                    <Building2 className="w-7 h-7 text-[#0044CC]" />
                  </div>
                  <h4 className="font-bold text-lg">Gulshan-e-Iqbal Main Campus</h4>
                  <p className="text-xs text-slate-700 max-w-xs mx-auto">
                    Block 13-D, Main University Road, Opposite Safari Park Gate, Karachi
                  </p>
                  <a
                    href="https://maps.google.com/?q=Gulshan-e-Iqbal+Karachi"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0044CC] hover:text-blue-300 pt-1"
                  >
                    <span>Open in Google Maps</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <h4 className="font-bold text-base">Campus Landmarks & Directions</h4>
                <ul className="space-y-2.5 text-xs text-slate-600">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#0044CC] shrink-0 mt-0.5" />
                    <span>2 minutes walk from Main University Road Bus & Red Line BRT stop.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#0044CC] shrink-0 mt-0.5" />
                    <span>Dedicated parent waiting lounge and admission counseling desk on Ground Floor.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#0044CC] shrink-0 mt-0.5" />
                    <span>Separate air-conditioned classrooms and science labs for 1st & 2nd Year.</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Already Enrolled Portal Box */}
            <div className="bg-gradient-to-br from-blue-600/20 to-slate-900 border border-blue-200 rounded-3xl p-7 space-y-4">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-7 h-7 text-[#0044CC] shrink-0" />
                <div>
                  <h4 className="font-bold text-base">Already an Enrolled Student or Teacher?</h4>
                  <p className="text-xs text-slate-700">Access marks, attendance, and assignments online.</p>
                </div>
              </div>
              <Link
                href="/login"
                className="w-full bg-[#0044CC] hover:bg-[#003399] text-white text-sm font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition"
              >
                <Lock className="w-4 h-4" />
                <span>Go to Portal Login</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FREQUENTLY ASKED QUESTIONS (FAQ) */}
      <section className="border-t border-slate-200 bg-white/35">
        <div className="max-w-4xl mx-auto px-6 py-20 space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0044CC] bg-blue-50 border border-blue-200 px-3 py-1 rounded-full">
              Common Questions
            </span>
            <h2 className="text-3xl font-extrabold">Frequently Asked Questions</h2>
            <p className="text-sm text-slate-600">
              Quick answers for parents and students planning to join E-Complex College.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-semibold text-sm sm:text-base text-slate-100">{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-600 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#0044CC]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-200/70 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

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
                <span>Mon – Sat: 2:00 PM – 9:00 PM</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
            <p>© 2026 E-Complex College. All rights reserved.</p>
            <p>Digital Academic Management System • 1st & 2nd Year</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
