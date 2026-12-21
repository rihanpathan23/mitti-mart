import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  HeartHandshake,
  Store,
  Target,
} from 'lucide-react';
import MittiMartLogo from '../components/MittiMartLogo';

interface ProfileEntry {
  id: string;
  sectionLabel: string;
  name: string;
  title: string;
  roleLabel?: string;
  description: string;
  imageUrl: string;
  initials: string;
  accent: 'brand' | 'gold';
}

const VERTICAL_PROFILES: ProfileEntry[] = [
  {
    id: 'kb-rohamare',
    sectionLabel: 'THE LEGACY THAT INSPIRES US',
    name: 'Late Sahakar Maharshi Shri K. B. Rohamare (Dada)',
    title: 'Founder Chairman – Kopargaon Taluka Education Society',
    description:
      'A visionary leader who dedicated his efforts to rural education and social development. His vision laid the foundation of educational opportunities for rural communities and continues to inspire initiatives like Mitti Mart.',
    imageUrl: '/images/rohamare-dada.png',
    initials: 'KR',
    accent: 'gold',
  },
  {
    id: 'sandeep-rohamare',
    sectionLabel: 'TRUSTEE – K. J. SOMAIYA COLLEGE',
    name: 'Sandeep Dada Rohamare',
    title: 'Trustee – K. J. Somaiya College of Arts, Commerce and Science, Kopargaon',
    roleLabel: 'Trustee – K. J. Somaiya College',
    description:
      'Supporting student innovation, institutional growth, and grassroots initiatives that empower local talent and small businesses across India.',
    imageUrl: '/images/trustee-sandeep-rohamare.jpeg',
    initials: 'SR',
    accent: 'brand',
  },
  {
    id: 'vijay-thange',
    sectionLabel: "FROM THE PRINCIPAL'S DESK",
    name: 'Prof. Dr. Vijay Thange',
    title: 'Principal – K. J. Somaiya College of Arts, Commerce and Science, Kopargaon',
    description:
      "Believes in education beyond classrooms, encouraging innovation, entrepreneurship and practical learning. Mitti Mart reflects the institution's commitment to connecting education with community development.",
    imageUrl: '/images/principal-vijay-thange.jpeg',
    initials: 'VT',
    accent: 'gold',
  },
  {
    id: 'ra-jadhav',
    sectionLabel: 'THE IDEATOR OF MITTI MART',
    name: 'Prof. Dr. R. A. Jadhav',
    title: 'Ideator of Mitti Mart',
    description:
      'Conceptualised Mitti Mart with the vision of empowering local entrepreneurs through digital technology and connecting traditional businesses with modern marketplaces across India.',
    imageUrl: '/images/ideator-ra-jadhav.jpeg',
    initials: 'RJ',
    accent: 'brand',
  },
];

// Vijay Somase first, Neha Gurave after
const TEAM_VERTICAL_PROFILES: ProfileEntry[] = [
  {
    id: 'vd-somase',
    sectionLabel: 'OUR TEAM',
    name: 'Prof. V. D. Somase',
    title: 'Department of Commerce and Management',
    roleLabel: 'Business Development and Marketplace Coordination.',
    description:
      'Contributes to marketplace planning, vendor engagement, product categorisation and business coordination.',
    imageUrl: '/images/team-vd-somase.jpeg',
    initials: 'VS',
    accent: 'gold',
  },
  {
    id: 'neha-gurave',
    sectionLabel: 'OUR TEAM',
    name: 'Prof. Neha Gurave',
    title: 'Soft Skills Trainer and Training Officer',
    roleLabel: 'Communication, Capacity Building and Community Engagement.',
    description:
      'Supports vendor interaction, communication, training and coordination between students and local entrepreneurs.',
    imageUrl: '/images/team-neha-gurave.jpeg',
    initials: 'NG',
    accent: 'brand',
  },
  {
    id: 'oa-dhanwate',
    sectionLabel: 'OUR TEAM',
    name: 'Prof. O. A. Dhanwate',
    title: 'Department of Computer Science',
    roleLabel: 'Technical Support.',
    description:
      'Provides technical guidance and supports campus technical coordination for the initiative.',
    imageUrl: '/images/team-oa-dhanwate.jpeg',
    initials: 'OD',
    accent: 'brand',
  },
  {
    id: 'rihan-pathan',
    sectionLabel: 'OUR TEAM',
    name: 'Rihan Pathan',
    title: 'T.Y. B.Sc. Computer Science',
    roleLabel: 'Full-Stack Developer of Website — Developed whole MITTI MART website alone.',
    description:
      'Full-Stack Developer of Website — Developed whole MITTI MART website alone, handling frontend UI, backend APIs, database schema, localization, and end-to-end implementation.',
    imageUrl: '/images/team-rihan-pathan.jpeg',
    initials: 'RP',
    accent: 'gold',
  },
];

function ExpandableVerticalCard({ item }: { item: ProfileEntry }) {
  const [expanded, setExpanded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article className="overflow-hidden rounded-3xl border border-slate-200 bg-surface shadow-sm transition hover:border-brand-500">
      <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-2.5">
        <span className="text-xs font-extrabold tracking-wide text-brand-700">
          {item.sectionLabel}
        </span>
      </div>

      {/* Image Section */}
      <div
        className={`flex w-full items-center justify-center p-4 ${
          item.accent === 'gold'
            ? 'bg-gradient-to-br from-gold-100/60 via-gold-50/40 to-brand-50/30'
            : 'bg-gradient-to-br from-brand-100/60 via-brand-50/40 to-slate-100/50'
        }`}
      >
        {!imgFailed ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            onError={() => setImgFailed(true)}
            className="h-64 w-full max-w-sm rounded-2xl object-contain sm:h-72"
          />
        ) : (
          <div className="flex h-52 w-full max-w-sm flex-col items-center justify-center rounded-2xl text-center">
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-extrabold shadow-sm ${
                item.accent === 'gold' ? 'bg-gold-500 text-ink-900' : 'bg-brand-600 text-white'
              }`}
            >
              {item.initials}
            </div>
            <span className="mt-2 text-xs font-semibold text-ink-600">{item.name}</span>
          </div>
        )}
      </div>

      {/* Name & Designation Always Visible + Arrow Below Image */}
      <div className="border-t border-slate-100 px-6 pt-4 pb-3 text-center">
        <h3 className="text-lg font-extrabold text-ink-900">{item.name}</h3>
        <p className="mt-1 text-xs font-bold italic text-brand-600 sm:text-sm">{item.title}</p>

        <div className="mt-3 flex justify-center">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            aria-label={expanded ? `Hide info for ${item.name}` : `View info for ${item.name}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs font-bold text-ink-900 transition hover:border-brand-600 hover:bg-brand-50 hover:text-brand-700"
          >
            <span>{expanded ? 'Hide Info' : 'View Info'}</span>
            {expanded ? (
              <ChevronUp className="h-4 w-4 text-brand-600" />
            ) : (
              <ChevronDown className="h-4 w-4 text-brand-600" />
            )}
          </button>
        </div>
      </div>

      {/* Role & Full Info Revealed on Arrow Click */}
      {expanded && (
        <div className="border-t border-slate-100 bg-slate-50/40 px-6 py-4">
          {item.roleLabel && (
            <div className="rounded-xl bg-gold-50/90 px-3.5 py-2 text-xs text-ink-900">
              <span className="font-extrabold text-gold-600">Role: </span>
              <span className="font-medium">{item.roleLabel}</span>
            </div>
          )}

          <p className="mt-3 text-sm leading-relaxed text-ink-600">{item.description}</p>
        </div>
      )}
    </article>
  );
}

export default function AboutPage() {
  const [teamSectionOpen, setTeamSectionOpen] = useState(true);

  return (
    <div className="overflow-x-hidden pb-16">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-ink-900 via-brand-700 to-brand-600 text-white">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <span className="inline-flex items-center rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-gold-100 ring-1 ring-white/20">
            All-India Local Business Marketplace
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">MITTI MART</h1>
          <p className="mt-2 text-xl font-bold text-gold-100 sm:text-2xl">
            मिट्टी से बाज़ार तक, हुनर कि पहचान!
          </p>
          <p className="mt-3 inline-flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20 sm:text-sm">
            <Building2 className="h-4 w-4 shrink-0 text-gold-500" />
            <span>
              An initiative of K. J. Somaiya College of Arts, Commerce and Science. Kopargaon
            </span>
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-5 py-2.5 text-sm font-bold text-ink-900 shadow-sm transition hover:bg-gold-600 hover:text-white"
            >
              <Compass className="h-4 w-4" />
              Explore Marketplace
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/25"
            >
              <Store className="h-4 w-4" />
              Become a Seller
            </Link>
          </div>
        </div>
      </section>

      {/* Single Vertical Stack */}
      <div className="mx-auto max-w-4xl space-y-8 px-4 pt-10 sm:px-6 lg:px-8">
        {/* ABOUT US */}
        <section className="space-y-4 rounded-3xl border border-slate-200 bg-surface p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <MittiMartLogo size="md" showText />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-700">
            <HeartHandshake className="h-3.5 w-3.5" />
            ABOUT US
          </span>
          <h2 className="text-xl font-extrabold text-ink-900 sm:text-2xl">
            An initiative of K. J. Somaiya College of Arts, Commerce and Science. Kopargaon
          </h2>
          <p className="text-sm leading-relaxed text-ink-600 sm:text-base">
            Mitti Mart is a digital marketplace connecting local artisans, farmers, traditional
            craftsmen and small businesses across India with digital opportunities. Inspired by Vocal
            for Local, we aim to promote indigenous products, empower local entrepreneurs who cannot
            easily come onto big online platforms, and bring traditional skills to the digital
            world.
          </p>
        </section>

        {/* OUR MISSION & OUR VISION First */}
        <section className="space-y-5">
          <div className="rounded-3xl border border-gold-500/30 bg-gold-50/70 p-6 shadow-sm sm:p-7">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-500 text-ink-900">
              <Target className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-ink-900">OUR MISSION</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-600 sm:text-base">
              To connect local talent with technology, promote Vocal for Local and encourage
              sustainable entrepreneurship across India.
            </p>
          </div>

          <div className="rounded-3xl border border-brand-200 bg-brand-50/60 p-6 shadow-sm sm:p-7">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-600 text-white">
              <Eye className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-ink-900">OUR VISION</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-600 sm:text-base">
              To empower local entrepreneurs across India, preserve traditional craftsmanship and
              create digital opportunities for local communities.
            </p>
          </div>
        </section>

        {/* Vertical Sequence: K.B. Rohamare -> Sandeep Dada Rohamare -> Vijay Thange -> Jadhav Sir */}
        <section className="space-y-6">
          {VERTICAL_PROFILES.map((person) => (
            <ExpandableVerticalCard key={person.id} item={person} />
          ))}
        </section>

        {/* OUR TEAM Section */}
        <section className="space-y-5">
          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-surface px-5 py-3.5 shadow-sm">
            <h2 className="text-lg font-extrabold tracking-wide text-brand-700">OUR TEAM</h2>
            <button
              type="button"
              onClick={() => setTeamSectionOpen((prev) => !prev)}
              aria-label="Toggle Our Team"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-ink-900 hover:border-brand-600"
            >
              <span>{teamSectionOpen ? 'Collapse' : 'Expand'}</span>
              {teamSectionOpen ? (
                <ChevronUp className="h-4 w-4 text-brand-600" />
              ) : (
                <ChevronDown className="h-4 w-4 text-brand-600" />
              )}
            </button>
          </div>

          {teamSectionOpen && (
            <div className="space-y-6">
              {TEAM_VERTICAL_PROFILES.map((member) => (
                <ExpandableVerticalCard key={member.id} item={member} />
              ))}
            </div>
          )}
        </section>

        {/* Closing Brand Banner */}
        <section className="rounded-3xl bg-gradient-to-r from-ink-900 via-brand-700 to-brand-600 px-6 py-8 text-center text-white shadow-md">
          <p className="text-xl font-extrabold tracking-tight sm:text-2xl">MITTI MART</p>
          <p className="mt-1 text-sm font-semibold italic text-gold-100 sm:text-base">
            Mitti Se Bazaar Tak, Hunar Ki Pehchaan!
          </p>
          <p className="mt-2 text-xs font-medium tracking-wide text-brand-100 sm:text-sm">
            Rooted in Our Soil. Inspired by Our People. Connected to the World.
          </p>
        </section>
      </div>
    </div>
  );
}