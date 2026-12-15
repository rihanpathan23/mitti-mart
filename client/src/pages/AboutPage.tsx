import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Building2,
  Compass,
  Globe2,
  GraduationCap,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
} from 'lucide-react';
import MittiMartLogo from '../components/MittiMartLogo';

interface TeamMember {
  id: string;
  roleBadge: string;
  name: string;
  designation: string;
  institution: string;
  bio: string;
  photoUrl: string;
  initials: string;
  accent: 'brand' | 'gold';
}

// Replace photoUrl files inside client/public/images/ and update Principal / Teacher names anytime
const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'principal',
    roleBadge: 'Principal',
    name: 'Dr. Principal Name',
    designation: 'Principal, K.J. Somaiya College',
    institution: 'Kopargaon Taluka Education Society, Kopargaon',
    bio: 'Guiding academic excellence, student innovation, and community-driven digital initiatives at K.J. Somaiya College of Arts, Commerce & Science, Kopargaon.',
    photoUrl: '/images/principal.jpg',
    initials: 'PR',
    accent: 'brand',
  },
  {
    id: 'teacher',
    roleBadge: 'Project Guide & Mentor',
    name: 'Prof. Guide / HOD Name',
    designation: 'Department of Computer Science',
    institution: 'K.J. Somaiya College, Kopargaon',
    bio: 'Mentoring software architecture, database engineering, and practical real-world problem solving for rural and semi-urban digital transformation.',
    photoUrl: '/images/teacher.jpg',
    initials: 'PG',
    accent: 'gold',
  },
  {
    id: 'developer',
    roleBadge: 'Full-Stack Developer',
    name: 'Pathan Rihan Hasan (Star)',
    designation: 'TY B.Sc. Computer Science • Roll No. 126',
    institution: 'K.J. Somaiya College, Kopargaon',
    bio: 'Designed, architected, and built MITTI MART end-to-end—bringing local artisans, handloom weavers, and neighborhood shops directly onto a zero-middlemen digital marketplace.',
    photoUrl: '/images/developer.jpg',
    initials: 'RH',
    accent: 'brand',
  },
];

const CORE_PILLARS = [
  {
    icon: HeartHandshake,
    title: 'Zero Middlemen, Fair Value',
    desc: 'Every rupee paid by a customer goes directly to the local potter, weaver, farmer, or neighborhood shopkeeper without heavy marketplace commissions.',
  },
  {
    icon: Compass,
    title: 'Hyperlocal GPS Discovery',
    desc: 'Built-in Haversine distance sorting helps buyers discover authentic artisans and stores within walking or short-delivery distance in their own town.',
  },
  {
    icon: Globe2,
    title: '6 Indian Languages',
    desc: 'Designed for Bharat with native support for English, हिन्दी, मराठी, ગુજરાતી, தமிழ், and తెలుగు so every artisan and buyer feels at home.',
  },
  {
    icon: ShieldCheck,
    title: 'Direct Call, WhatsApp & Pickup',
    desc: 'Customers can call or WhatsApp sellers directly, inspect items at the local shop via Google Maps, or choose doorstep delivery and store pickup.',
  },
];

function MemberCard({ member }: { member: TeamMember }) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-surface shadow-sm transition hover:-translate-y-1 hover:border-brand-500 hover:shadow-md">
      {/* Top Accent Strip */}
      <div
        className={`h-20 bg-gradient-to-r ${
          member.accent === 'gold'
            ? 'from-gold-600 via-gold-500 to-brand-600'
            : 'from-ink-900 via-brand-700 to-brand-500'
        }`}
      />

      <div className="flex flex-1 flex-col items-center px-6 pb-6 text-center">
        {/* Portrait Photo with Clean Fallback */}
        <div className="-mt-12 flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-surface bg-brand-50 shadow-md">
          {!imgError ? (
            <img
              src={member.photoUrl}
              alt={`${member.name} - ${member.roleBadge}`}
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-2xl font-extrabold text-brand-700">{member.initials}</span>
          )}
        </div>

        <span
          className={`mt-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
            member.accent === 'gold'
              ? 'bg-gold-50 text-gold-600 ring-1 ring-gold-500/30'
              : 'bg-brand-50 text-brand-700 ring-1 ring-brand-500/30'
          }`}
        >
          <Award className="h-3.5 w-3.5" />
          {member.roleBadge}
        </span>

        <h3 className="mt-3 text-lg font-extrabold text-ink-900">{member.name}</h3>
        <p className="mt-0.5 text-xs font-bold text-brand-600">{member.designation}</p>
        <p className="mt-0.5 text-[11px] font-medium text-ink-600">{member.institution}</p>

        <p className="mt-3 text-xs leading-relaxed text-ink-600">{member.bio}</p>
      </div>
    </article>
  );
}

export default function AboutPage() {
  return (
    <div className="pb-16">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-ink-900 via-brand-700 to-brand-600 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-gold-500/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-18">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-gold-100 ring-1 ring-white/20">
              <Sparkles className="h-3.5 w-3.5 text-gold-500" />
              मिट्टी से बाज़ार तक, हुनर की पहचान!
            </span>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Empowering Local Artisans &amp; Neighborhood Businesses
            </h1>

            <p className="mt-4 text-sm leading-relaxed text-brand-100 sm:text-base">
              MITTI MART is a zero-budget, community-first hyperlocal e-commerce platform built to
              connect traditional potters, handloom weavers, organic farmers, and small-town
              merchants directly with nearby customers—eliminating middlemen and keeping local
              economies thriving.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-bold text-ink-900 shadow-sm transition hover:bg-gold-600 hover:text-white"
              >
                <Compass className="h-4 w-4" />
                Explore Local Sellers
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/25"
              >
                <Store className="h-4 w-4" />
                Register Your Shop
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-4 pt-12 sm:px-6 lg:px-8">
        {/* Story & Symbolism Card */}
        <section className="grid items-center gap-8 rounded-3xl border border-slate-200 bg-surface p-6 shadow-sm sm:p-8 lg:grid-cols-3">
          <div className="flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-brand-50 to-gold-50 p-8 text-center">
            <MittiMartLogo size="lg" showText showTagline />
            <p className="mt-4 text-xs font-medium leading-relaxed text-ink-600">
              Our emblem symbolizes direct trust: a customer&apos;s hand offering fair value (₹)
              directly to the artisan&apos;s hand cradling handcrafted heritage.
            </p>
          </div>

          <div className="space-y-4 lg:col-span-2">
            <h2 className="text-2xl font-extrabold text-ink-900">Why We Built MITTI MART</h2>
            <p className="text-sm leading-relaxed text-ink-600">
              Across towns and villages in Maharashtra and India, skilled potters, bamboo
              craftspeople, handloom weavers, and local food producers create extraordinary products
              every day—yet struggle to reach digital buyers without losing 20–35% of their earnings
              to aggregators and middlemen.
            </p>
            <p className="text-sm leading-relaxed text-ink-600">
              MITTI MART bridges this gap with a clean, fast, multilingual web platform where any
              local seller can open a digital storefront in minutes, list products across 8
              authentic categories, and receive direct orders for store pickup or local delivery.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
              <div className="rounded-2xl bg-brand-50/70 p-3.5 text-center">
                <p className="text-xl font-extrabold text-brand-700">0%</p>
                <p className="text-[11px] font-semibold text-ink-600">Middleman Commission</p>
              </div>
              <div className="rounded-2xl bg-gold-50 p-3.5 text-center">
                <p className="text-xl font-extrabold text-gold-600">8</p>
                <p className="text-[11px] font-semibold text-ink-600">Local Craft Categories</p>
              </div>
              <div className="rounded-2xl bg-brand-50/70 p-3.5 text-center">
                <p className="text-xl font-extrabold text-brand-700">6</p>
                <p className="text-[11px] font-semibold text-ink-600">Indian Languages</p>
              </div>
              <div className="rounded-2xl bg-gold-50 p-3.5 text-center">
                <p className="text-xl font-extrabold text-gold-600">GPS</p>
                <p className="text-[11px] font-semibold text-ink-600">Hyperlocal Sorting</p>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Core Pillars */}
        <section>
          <div className="text-center">
            <h2 className="text-2xl font-extrabold text-ink-900 sm:text-3xl">
              How MITTI MART Works
            </h2>
            <p className="mt-1 text-sm text-ink-600">
              Built with modern full-stack engineering for speed, simplicity, and local trust
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm transition hover:border-brand-500"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-ink-900">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-600">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Institutional Roots Section */}
        <section className="rounded-3xl border border-brand-200 bg-gradient-to-r from-brand-50/80 via-surface to-gold-50/70 p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3 py-1 text-xs font-bold text-white">
                <Building2 className="h-3.5 w-3.5" />
                Academic &amp; Community Roots
              </span>
              <h2 className="text-xl font-extrabold text-ink-900 sm:text-2xl">
                Kopargaon Taluka Education Society&apos;s K.J. Somaiya College, Kopargaon
              </h2>
              <p className="max-w-3xl text-sm leading-relaxed text-ink-600">
                Conceptualized and developed in the Department of Computer Science at K.J. Somaiya
                College of Arts, Commerce &amp; Science, Kopargaon—inspired by the rich artisan and
                agricultural heritage of Ahilyanagar district, Maharashtra.
              </p>
            </div>
            <div className="inline-flex shrink-0 items-center gap-2 rounded-2xl border border-slate-200 bg-surface px-4 py-3 text-xs font-bold text-ink-900 shadow-sm">
              <MapPin className="h-4 w-4 text-gold-600" />
              Kopargaon, Maharashtra 423601
            </div>
          </div>
        </section>

        {/* Leadership, Faculty & Developer Team Section */}
        <section>
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3.5 py-1 text-xs font-bold text-brand-700">
              <GraduationCap className="h-4 w-4" />
              Guidance &amp; Development Team
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-ink-900 sm:text-3xl">
              Principal, Mentor &amp; Developer
            </h2>
            <p className="mt-1 text-sm text-ink-600">
              The leadership, academic mentorship, and engineering behind MITTI MART
            </p>
          </div>

          <div className="mt-7 grid gap-6 md:grid-cols-3">
            {TEAM_MEMBERS.map((member) => (
              <MemberCard key={member.id} member={member} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}