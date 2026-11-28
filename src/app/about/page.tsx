'use client';

import React from 'react';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import {
  Eye,
  Target,
  Lightbulb,
  ClipboardCheck,
  Laptop,
  Users,
  Award,
  ShieldCheck,
  Quote,
  BookOpen,
  Atom,
  FlaskConical,
  Calculator,
  Dna,
  Code2,
  Landmark,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

export default function AboutUsPage() {
  const missionPillars = [
    {
      icon: Lightbulb,
      color: 'text-[#0044CC]',
      bg: 'bg-blue-50 border-blue-200',
      title: 'Concept-Driven College Lectures',
      desc: 'Moving beyond rote memorization by building strong foundational concepts across Science, Commerce, and Arts from day one.',
    },
    {
      icon: ClipboardCheck,
      color: 'text-[#F26522]',
      bg: 'bg-orange-50 border-orange-200',
      title: 'Weekly & Pre-Board Exam Rigor',
      desc: 'Structured monthly tests, mid-terms, and pre-board exams modeled strictly on Intermediate Board patterns for exam confidence.',
    },
    {
      icon: Laptop,
      color: 'text-[#0044CC]',
      bg: 'bg-blue-50 border-blue-200',
      title: '100% Digital Campus Transparency',
      desc: 'Live student, faculty, and parent portal access for marks, daily attendance, assignments, timetables, and fee verification.',
    },
    {
      icon: Users,
      color: 'text-[#F26522]',
      bg: 'bg-orange-50 border-orange-200',
      title: 'Individual Scholar Mentorship',
      desc: 'Focused section sizes with dedicated academic advising so no 1st Year or 2nd Year student is left behind.',
    },
    {
      icon: Award,
      color: 'text-[#0044CC]',
      bg: 'bg-blue-50 border-blue-200',
      title: 'Board & University Readiness',
      desc: 'Aligning Pre-Engineering, Pre-Medical, ICS, Commerce, and Humanities studies with ECAT, MDCAT, and top university standards.',
    },
    {
      icon: ShieldCheck,
      color: 'text-[#F26522]',
      bg: 'bg-orange-50 border-orange-200',
      title: 'Discipline, Ethics & Accountability',
      desc: 'Maintaining a punctual, respectful, and motivating college environment that shapes responsible young scholars.',
    },
  ];

  const teamMembers = [
    {
      name: 'Prof. Kamran Siddiqui',
      role: 'Head of Physics Department',
      qualification: 'M.Sc. Physics • 14+ Years Experience',
      badge: 'Pre-Engineering & Pre-Medical',
      icon: Atom,
      accent: 'text-[#0044CC] bg-blue-50 border-blue-200',
    },
    {
      name: 'Dr. Hina Farooq',
      role: 'Senior Chemistry Specialist',
      qualification: 'Ph.D. Organic Chemistry • 11+ Years Experience',
      badge: 'XI & XII Chemistry',
      icon: FlaskConical,
      accent: 'text-[#0044CC] bg-blue-50 border-blue-200',
    },
    {
      name: 'Prof. Salman Ahmed',
      role: 'Lead Mathematics Lecturer',
      qualification: 'M.Phil. Mathematics • 12+ Years Experience',
      badge: 'Calculus & Analytical Geometry',
      icon: Calculator,
      accent: 'text-[#F26522] bg-orange-50 border-orange-200',
    },
    {
      name: 'Dr. Sana Mir',
      role: 'Head of Biology & Medical Track',
      qualification: 'MBBS, M.Sc. Zoology • 9+ Years Experience',
      badge: 'Pre-Medical Faculty',
      icon: Dna,
      accent: 'text-[#0044CC] bg-blue-50 border-blue-200',
    },
    {
      name: 'Engr. Bilal Raza',
      role: 'Computer Science & IT Lead',
      qualification: 'B.E. Software Engineering • 8+ Years Experience',
      badge: 'ICS & Digital Campus Lead',
      icon: Code2,
      accent: 'text-[#F26522] bg-orange-50 border-orange-200',
    },
    {
      name: 'Prof. Tariq Jamil',
      role: 'Head of Commerce & Economics',
      qualification: 'M.Com, MBA Finance • 13+ Years Experience',
      badge: 'I.Com & Business Studies',
      icon: Landmark,
      accent: 'text-[#0044CC] bg-blue-50 border-blue-200',
    },
    {
      name: 'Prof. Nighat Jabeen',
      role: 'English, Arts & Academic Coordinator',
      qualification: 'M.A. English Literature • 15+ Years Experience',
      badge: 'Humanities & Student Counseling',
      icon: BookOpen,
      accent: 'text-[#F26522] bg-orange-50 border-orange-200',
    },
  ];

  return (
    <div className="min-h-screen text-slate-900 flex flex-col">
      <Navbar />

      {/* PAGE HERO BANNER — RICH ROYAL COBALT & ORANGE ACCENT */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#002B80] via-[#0044CC] to-[#0B1F4A] text-white border-b border-blue-950">
        <div
          className="absolute inset-0 opacity-25 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 85% 20%, #F26522 0%, transparent 42%), radial-gradient(circle at 12% 85%, #3B82F6 0%, transparent 45%)',
          }}
        />
        <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24 relative">
          <div className="max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-200 bg-white/10 border border-white/20 px-4 py-1.5 rounded-full backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#F26522]" />
              About E-Complex College of Science, Commerce &amp; Arts
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight text-white">
              Inspiring Excellence in{' '}
              <span className="text-[#FF8547]">1st Year &amp; 2nd Year</span> Education.
            </h1>
            <p className="text-blue-100 text-base sm:text-lg leading-relaxed">
              Since our inception in Karachi, E-Complex College has been dedicated to empowering
              Intermediate scholars across Science, Commerce, and Arts with conceptual clarity,
              disciplined testing, and real-time digital progress tracking.
            </p>
          </div>
        </div>
      </section>

      {/* OUR VISION SECTION */}
      <section className="max-w-7xl mx-auto w-full px-6 py-20">
        <div className="bg-white/95 backdrop-blur-xs border border-slate-200/90 shadow-lg shadow-blue-950/5 rounded-3xl p-8 sm:p-12 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 text-[#0044CC] px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
              <Eye className="w-4 h-4" />
              <span>Our Vision</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
              To Be the Most Trusted Academic &amp; Digital College Hub for Future Leaders
            </h2>
            <p className="text-slate-700 leading-relaxed">
              We envision an educational institution where every 1st Year and 2nd Year scholar
              discovers their true academic potential with confidence. By uniting seasoned
              educators with real-time digital performance tools, E-Complex College sets a premier
              benchmark for Intermediate education across Sindh.
            </p>
            <div className="grid sm:grid-cols-2 gap-3.5 pt-2 text-sm font-medium text-slate-800">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#0044CC] shrink-0" />
                <span>Zero guesswork in board preparation</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#F26522] shrink-0" />
                <span>Real-time parent &amp; scholar visibility</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#0044CC] shrink-0" />
                <span>Strong foundation for Medical, Engineering &amp; Business</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#F26522] shrink-0" />
                <span>Character building alongside academics</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-white border border-blue-200/80 p-6 rounded-2xl space-y-2 shadow-xs">
              <p className="text-3xl font-extrabold text-[#0044CC]">10+</p>
              <p className="text-sm font-bold text-slate-900">Years of Impact</p>
              <p className="text-xs text-slate-600">
                Consistent A-1 &amp; A grades in HSC Board exams.
              </p>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-white border border-orange-200/80 p-6 rounded-2xl space-y-2 shadow-xs">
              <p className="text-3xl font-extrabold text-[#F26522]">98%</p>
              <p className="text-sm font-bold text-slate-900">Success Ratio</p>
              <p className="text-xs text-slate-600">
                High distinction rate across Science, Commerce &amp; Arts.
              </p>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-white border border-orange-200/80 p-6 rounded-2xl space-y-2 shadow-xs">
              <p className="text-3xl font-extrabold text-[#F26522]">3,500+</p>
              <p className="text-sm font-bold text-slate-900">Alumni Network</p>
              <p className="text-xs text-slate-600">
                Studying in top medical, engineering &amp; business universities.
              </p>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-white border border-blue-200/80 p-6 rounded-2xl space-y-2 shadow-xs">
              <p className="text-3xl font-extrabold text-[#0044CC]">3-in-1</p>
              <p className="text-sm font-bold text-slate-900">Digital Campus</p>
              <p className="text-xs text-slate-600">
                Dedicated portals for Students, Faculty &amp; Administration.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* OUR MISSION — SIX CORE PILLARS */}
      <section className="border-y border-slate-200/80 bg-white/70 backdrop-blur-xs">
        <div className="max-w-7xl mx-auto px-6 py-20 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 bg-orange-50 border border-orange-200 text-[#F26522] px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
              <Target className="w-4 h-4" />
              <span>Our Mission</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              Six Core Pillars Driving Our Mission Every Day
            </h2>
            <p className="text-slate-600">
              Explore how E-Complex College turns daily classroom effort into measurable board exam
              success.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {missionPillars.map((item) => {
              const IconComponent = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white border border-slate-200 hover:border-[#0044CC] rounded-2xl p-7 space-y-4 shadow-xs hover:shadow-md transition group"
                >
                  <div
                    className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${item.bg}`}
                  >
                    <IconComponent className={`w-6 h-6 ${item.color}`} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#0044CC] transition">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* OUR FOUNDER SECTION */}
      <section className="max-w-7xl mx-auto w-full px-6 py-20">
        <div className="bg-white border border-slate-200 shadow-lg shadow-blue-950/5 rounded-3xl p-8 sm:p-12 grid lg:grid-cols-12 gap-10 items-center">
          {/* Founder Profile Card (4 cols) */}
          <div className="lg:col-span-4 bg-gradient-to-b from-[#F4F7FC] to-white border border-blue-100 rounded-2xl p-7 text-center space-y-4">
            <div className="w-24 h-24 mx-auto rounded-2xl bg-gradient-to-br from-[#0044CC] to-[#F26522] flex items-center justify-center text-3xl font-extrabold text-white shadow-lg">
              TM
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-slate-900">Dr. Tariq Mahmood</h3>
              <p className="text-sm text-[#0044CC] font-bold">Principal &amp; Founder</p>
              <p className="text-xs text-slate-600 mt-1">
                Ph.D. Education Leadership • M.Sc. Physics
              </p>
            </div>
            <div className="pt-3 border-t border-slate-200 flex flex-wrap justify-center gap-2 text-xs font-medium">
              <span className="bg-blue-50 border border-blue-200 px-3 py-1 rounded-full text-[#0044CC]">
                18+ Yrs Academic Leadership
              </span>
              <span className="bg-orange-50 border border-orange-200 px-3 py-1 rounded-full text-[#D95312]">
                Board Curriculum Mentor
              </span>
            </div>
          </div>

          {/* Founder Message (8 cols) */}
          <div className="lg:col-span-8 space-y-5">
            <div className="inline-flex items-center gap-2 bg-orange-50 border border-orange-200 text-[#F26522] px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
              <Quote className="w-4 h-4" />
              <span>From Our Principal&apos;s Desk</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              &ldquo;Great Results Happen When Faculty, Scholars, and Parents Work on the Same
              Page.&rdquo;
            </h3>
            <p className="text-slate-700 leading-relaxed">
              When I founded E-Complex College of Science, Commerce and Arts, my objective was
              clear: build an institution where Intermediate students are mentored with honesty,
              structured testing, and personal care rather than crowded lecture halls.
            </p>
            <p className="text-slate-600 leading-relaxed">
              With our dedicated digital campus portal, every test score, attendance log, and
              assignment is visible in real time—empowering scholars to take ownership of their
              growth and giving parents complete peace of mind.
            </p>
          </div>
        </div>
      </section>

      {/* OUR TEAM / FACULTY SECTION */}
      <section className="border-t border-slate-200/80 bg-white/75 backdrop-blur-xs">
        <div className="max-w-7xl mx-auto px-6 py-20 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#0044CC] bg-blue-50 border border-blue-200 px-3.5 py-1 rounded-full">
              Our Academic Faculty
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              Meet the Faculty Behind Our Top Board Results
            </h2>
            <p className="text-slate-600">
              Dedicated department heads and mentors guiding 1st Year and 2nd Year scholars across
              Science, Commerce, and Arts.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {teamMembers.map((member) => {
              const IconComp = member.icon;
              return (
                <div
                  key={member.name}
                  className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xs hover:border-[#0044CC] hover:shadow-md transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className={`p-3 rounded-xl border ${member.accent}`}>
                      <IconComp className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-semibold bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1 rounded-full">
                      {member.badge}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{member.name}</h3>
                    <p className="text-sm text-[#0044CC] font-semibold">{member.role}</p>
                    <p className="text-xs text-slate-600 mt-1">{member.qualification}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom CTA Banner */}
          <div className="bg-gradient-to-r from-[#002B80] via-[#0044CC] to-[#0B1F4A] text-white rounded-3xl p-8 sm:p-10 flex flex-wrap items-center justify-between gap-6 shadow-xl">
            <div className="space-y-1.5">
              <h3 className="text-2xl font-extrabold text-white">
                Ready to Join E-Complex College?
              </h3>
              <p className="text-sm text-blue-100">
                Sign in to your scholar/faculty portal or contact our admissions office for 1st
                &amp; 2nd Year enrollment.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/login"
                className="bg-[#F26522] hover:bg-[#D95312] text-white text-sm font-semibold px-6 py-3 rounded-xl flex items-center gap-2 shadow-md transition"
              >
                <span>Portal Login</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/contact"
                className="bg-white hover:bg-blue-50 text-[#0044CC] text-sm font-semibold px-6 py-3 rounded-xl transition"
              >
                Contact Admissions
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}