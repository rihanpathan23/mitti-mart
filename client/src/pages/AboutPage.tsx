import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Building2,
  Compass,
  Eye,
  GraduationCap,
  HeartHandshake,
  Lightbulb,
  MapPin,
  ShieldCheck,
  Sparkles,
  Store,
  Target,
  Users,
} from 'lucide-react';
import MittiMartLogo from '../components/MittiMartLogo';

interface PersonProfile {
  id: string;
  sectionBadge?: string;
  name: string;
  title: string;
  roleLabel?: string;
  description: string;
  imageUrl: string;
  imageLabel: string;
  initials: string;
  accent: 'brand' | 'gold';
}

const LEADERSHIP_PROFILES: PersonProfile[] = [
  {
    id: 'legacy',
    sectionBadge: '1. THE LEGACY THAT INSPIRES US',
    name: 'Late Sahakar Maharshi Shri K. B. Rohamare (Dada)',
    title: 'Founder Chairman – Kopargaon Taluka Education Society',
    description:
      'A visionary leader who dedicated his efforts to rural education and social development. His vision laid the foundation of educational opportunities for rural communities and continues to inspire initiatives like Mitti Mart.',
    imageUrl: '/images/rohamare-dada.jpeg',
    imageLabel: 'Late Sahakar Maharshi Shri K. B. Rohamare',
    initials: 'KR',
    accent: 'gold',
  },
  {
    id: 'principal',
    sectionBadge: "2. FROM THE PRINCIPAL'S DESK",
    name: 'Prof. Dr. Vijay Thange',
    title: 'Principal – K. J. Somaiya College of Arts, Commerce and Science, Kopargaon',
    description:
      "Believes in education beyond classrooms, encouraging innovation, entrepreneurship and practical learning. Mitti Mart reflects the institution's commitment to connecting education with community development.",
    imageUrl: '/images/principal-vijay-thange.jpeg',
    imageLabel: 'Prof. Dr. Vijay Thange',
    initials: 'VT',
    accent: 'brand',
  },
  {
    id: 'trustee',
    sectionBadge: 'TRUSTEE – K. J. SOMAIYA COLLEGE',
    name: 'Sandeep Dada Rohamare',
    title: 'Trustee – K. J. Somaiya College of Arts, Commerce and Science, Kopargaon',
    roleLabel: 'Trustee – Kopargaon Taluka Education Society & K. J. Somaiya College',
    description:
      'Supporting student innovation, institutional growth, and grassroots community initiatives that empower local talent and rural enterprises around Kopargaon.',
    imageUrl: '/images/trustee-sandeep-rohamare.jpeg',
    imageLabel: 'Sandeep Dada Rohamare',
    initials: 'SR',
    accent: 'gold',
  },
  {
    id: 'ideator',
    sectionBadge: '3. THE IDEATOR OF MITTI MART',
    name: 'Prof. Dr. R. A. Jadhav',
    title: 'Ideator of Mitti Mart',
    description:
      'Conceptualised Mitti Mart with the vision of empowering local entrepreneurs through digital technology and connecting traditional businesses with modern marketplaces.',
    imageUrl: '/images/ideator-ra-jadhav.jpeg',
    imageLabel: 'Prof. Dr. R. A. Jadhav',
    initials: 'RJ',
    accent: 'brand',
  },
];

const TEAM_MEMBERS: PersonProfile[] = [
  {
    id: 'neha-gurave',
    name: 'Prof. Neha Gurave',
    title: 'Soft Skills Trainer and Training Officer',
    roleLabel: 'Communication, Capacity Building and Community Engagement.',
    description:
      'Supports vendor interaction, communication, training and coordination between students and local entrepreneurs.',
    imageUrl: '/images/team-neha-gurave.jpeg',
    imageLabel: 'Prof. Neha Gurave',
    initials: 'NG',
    accent: 'brand',
  },
  {
    id: 'vd-somase',
    name: 'Prof. V. D. Somase',
    title: 'Department of Commerce and Management',
    roleLabel: 'Business Development and Marketplace Coordination.',
    description:
      'Contributes to marketplace planning, vendor engagement, product categorisation and business coordination.',
    imageUrl: '/images/team-vd-somase.jpeg',
    imageLabel: 'Prof. V. D. Somase',
    initials: 'VS',
    accent: 'gold',
  },
  {
    id: 'oa-dhanwate',
    name: 'Prof. O. A. Dhanwate',
    title: 'Department of Computer Science',
    roleLabel: 'Technical Support and Digital Integration.',
    description:
      'Provides technical guidance and supports website coordination, digital integration and platform development.',
    imageUrl: '/images/team-oa-dhanwate.jpeg',
    imageLabel: 'Prof. O. A. Dhanwate',
    initials: 'OD',
    accent: 'brand',
  },
  {
    id: 'rihan-pathan',
    name: 'Rihan Pathan',
    title: 'T.Y. B.Sc. Computer Science',
    roleLabel: 'Website Developer and Technical Implementation.',
    description:
      'Responsible for website development, user interface implementation, backend integration and transforming the Mitti Mart concept into a functional digital marketplace.',
    imageUrl: '/images/team-rihan-pathan.jpeg',
    imageLabel: 'Rihan Pathan',
    initials: 'RP',
    accent: 'gold',
  },
];

function PortraitImage({
  src,
  alt,
  initials,
  accent,
}: {
  src: string;
  alt: string;
  initials: string;
  accent: 'brand' | 'gold';
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative h-48 w-full overflow-hidden ${
        accent === 'gold'
          ? 'bg-gradient-to-br from-gold-100 via-gold-50 to-brand-50'
          : 'bg-gradient-to-br from-brand-100 via-brand-50 to-slate-100'
      }`}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center px-4 text-center">
          <div
            className={`flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-extrabold shadow-sm ${
              accent === 'gold' ? 'bg-gold-500 text-ink-900' : 'bg-brand-600 text-white'
            }`}
          >
            {initials}
          </div>
          <span className="mt-2 text-[11px] font-semibold text-ink-600">Photo: {alt}</span>
        </div>
      )}
    </div>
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
              Where Local Roots Meet Digital Routes
            </span>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              MITTI MART
            </h1>
            <p className="mt-2 text-xl font-bold text-gold-100 sm:text-2xl">
              मिट्टी से बाज़ार तक, हुनर से पहचान!
            </p>
            <p className="mt-3 inline-flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20 sm:text-sm">
              <Building2 className="h-4 w-4 text-gold-500" />
              An initiative of K. J. Somaiya College of Arts, Commerce and Science, Kopargaon.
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
                Join as Local Seller
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-4 pt-12 sm:px-6 lg:px-8">
        {/* ABOUT US Section */}
        <section className="grid items-center gap-8 rounded-3xl border border-slate-200 bg-surface p-6 shadow-sm sm:p-8 lg:grid-cols-3">
          <div className="flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-brand-50 to-gold-50 p-8 text-center">
            <MittiMartLogo size="lg" showText showTagline />
            <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-brand-700">
              <MapPin className="h-3.5 w-3.5 text-gold-600" />
              Kopargaon Taluka, Maharashtra
            </p>
          </div>

          <div className="space-y-4 lg:col-span-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-700">
              <HeartHandshake className="h-3.5 w-3.5" />
              ABOUT US
            </span>
            <h2 className="text-2xl font-extrabold text-ink-900 sm:text-3xl">
              Connecting Local Artisans &amp; Small Businesses with Digital Opportunities
            </h2>
            <p className="text-sm leading-relaxed text-ink-600 sm:text-base">
              Mitti Mart is a digital marketplace connecting local artisans, farmers, traditional
              craftsmen and small businesses of Kopargaon Taluka with digital opportunities. Inspired
              by Vocal for Local, we aim to promote indigenous products, empower local
              entrepreneurs and bring traditional skills to the digital world.
            </p>
          </div>
        </section>

        {/* Sections 1, 2, Trustee & 3: Legacy, Principal's Desk, Trustee & Ideator */}
        <section className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {LEADERSHIP_PROFILES.map((person, index) => {
              const BadgeIcon =
                index === 0
                  ? Award
                  : index === 1
                    ? GraduationCap
                    : index === 2
                      ? ShieldCheck
                      : Lightbulb;
              return (
                <article
                  key={person.id}
                  className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-surface shadow-sm transition hover:-translate-y-1 hover:border-brand-500 hover:shadow-md"
                >
                  <div className="border-b border-slate-100 bg-slate-50/90 px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide text-brand-700">
                      <BadgeIcon className="h-3.5 w-3.5 shrink-0 text-gold-600" />
                      <span className="truncate">{person.sectionBadge}</span>
                    </span>
                  </div>

                  <PortraitImage
                    src={person.imageUrl}
                    alt={person.imageLabel}
                    initials={person.initials}
                    accent={person.accent}
                  />

                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-base font-extrabold text-ink-900">{person.name}</h3>
                    <p className="mt-1 text-xs font-bold italic text-brand-600">{person.title}</p>

                    {person.roleLabel && (
                      <div className="mt-2.5 rounded-xl bg-gold-50/80 px-3 py-1.5 text-[11px] font-semibold text-ink-900">
                        {person.roleLabel}
                      </div>
                    )}

                    <p className="mt-3 text-xs leading-relaxed text-ink-600">
                      {person.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Section 4: OUR TEAM */}
        <section className="space-y-6">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-brand-700">
              <Users className="h-3.5 w-3.5" />
              4. OUR TEAM
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-ink-900 sm:text-3xl">
              The People Building MITTI MART
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM_MEMBERS.map((member) => (
              <article
                key={member.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-surface shadow-sm transition hover:-translate-y-1 hover:border-brand-500 hover:shadow-md"
              >
                <PortraitImage
                  src={member.imageUrl}
                  alt={member.imageLabel}
                  initials={member.initials}
                  accent={member.accent}
                />

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-base font-extrabold text-ink-900">{member.name}</h3>
                  <p className="mt-0.5 text-xs font-semibold italic text-brand-600">
                    {member.title}
                  </p>

                  {member.roleLabel && (
                    <div className="mt-3 rounded-xl bg-gold-50/80 px-3 py-2 text-xs text-ink-900">
                      <span className="font-extrabold text-gold-600">Role: </span>
                      <span className="font-medium">{member.roleLabel}</span>
                    </div>
                  )}

                  <p className="mt-3 text-xs leading-relaxed text-ink-600">{member.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* OUR VISION & OUR MISSION */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-brand-200 bg-brand-50/60 p-7 shadow-sm">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-600 text-white">
              <Eye className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-ink-900">OUR VISION</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-600 sm:text-base">
              To empower local entrepreneurs, preserve traditional craftsmanship and create digital
              opportunities for rural communities.
            </p>
          </div>

          <div className="rounded-3xl border border-gold-500/30 bg-gold-50/70 p-7 shadow-sm">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-500 text-ink-900">
              <Target className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-ink-900">OUR MISSION</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-600 sm:text-base">
              To connect local talent with technology, promote Vocal for Local and encourage
              sustainable entrepreneurship.
            </p>
          </div>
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