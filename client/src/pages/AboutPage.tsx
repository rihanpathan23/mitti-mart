import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  HeartHandshake,
  Sparkles,
  Target,
} from 'lucide-react';
import MittiMartLogo from '../components/MittiMartLogo';

interface ProfileEntry {
  id: string;
  sectionLabel: string;
  name: string;
  title: string;
  highlight: string;
  roleLabel?: string;
  description: string;
  details: string[];
  imageUrl: string;
  initials: string;
  accent: 'brand' | 'gold';
}

const VERTICAL_PROFILES: ProfileEntry[] = [
  {
    id: 'kb-rohamare',
    sectionLabel: '1. THE LEGACY THAT INSPIRES US',
    name: 'Late Sahakar Maharshi Shri K. B. Rohamare (Dada)',
    title: 'Founder Chairman – Kopargaon Taluka Education Society',
    highlight: 'Empowering Rural Minds Since 1964 • Education, Cooperation & Village Development',
    roleLabel: 'Founder Chairman – Kopargaon Taluka Education Society',
    description:
      'Established in 1964 with the financial support of Padma Bhushan Late Shri K. J. Somaiya and land contribution by Late Shri Mohaniraj Korhalkar, Dada envisioned education as a powerful instrument for rural transformation.',
    details: [
      'Education for Transformation: Making education accessible and using knowledge as a foundation for progress.',
      'Empowerment through Opportunities: Encouraging individuals to develop their skills, become self-reliant and contribute to society.',
      'Village Development through Collective Growth: Promoting inclusive development by recognising and encouraging local potential.',
      'Guiding Thought: From educating minds to empowering hands – creating opportunities for a stronger and self-reliant society.',
    ],
    imageUrl: '/images/rohamare-dada.png',
    initials: 'KR',
    accent: 'gold',
  },
  {
    id: 'ashokrao-rohamare',
    sectionLabel: 'THE VISION FOR THE FUTURE',
    name: 'Ashokrao Karbhari Rohamare',
    title: 'Chairman, Kopargaon Taluka Education Society',
    highlight: 'Under the Visionary Leadership of Ashokrao Karbhari Rohamare',
    roleLabel: 'Chairman, Kopargaon Taluka Education Society',
    description:
      'The legacy of Late Sahakar Maharshi Shri K. B. Rohamare (Dada) continues to inspire generations. His vision of rural empowerment, education and self-reliance remains a guiding force for the institution.',
    details: [
      'Carrying this legacy forward, the present leadership under the chairmanship of Ashokrao Karbhari Rohamare envisions taking institutional initiatives beyond conventional boundaries and creating meaningful opportunities for the socio-economic development of the region.',
      'Mitti Mart reflects this progressive vision by connecting local talent, traditional entrepreneurship and indigenous products with the opportunities of the digital economy.',
      'It is a step towards building a self-reliant rural ecosystem where education, innovation and entrepreneurship work together for community development.',
      'A legacy inherited. A vision strengthened. A future empowered.',
    ],
    imageUrl: '/images/chairman-ashokrao-rohamare.jpeg',
    initials: 'AR',
    accent: 'gold',
  },
  {
    id: 'sanjeev-kulkarni',
    sectionLabel: 'FROM VISION TO IMPLEMENTATION',
    name: 'Adv. Sanjeev Kulkarni',
    title: 'Secretary, Kopargaon Taluka Education Society',
    highlight: 'The Institutional Commitment of Adv. Sanjeev Kulkarni',
    roleLabel: 'Secretary, Kopargaon Taluka Education Society',
    description:
      'A vision becomes meaningful when it is translated into action. Under the institutional guidance and administrative leadership of Adv. Sanjeev Kulkarni, Secretary, Kopargaon Taluka Education Society, initiatives like Mitti Mart receive the direction and encouragement required to move from conceptualisation to practical implementation.',
    details: [
      'Mitti Mart represents this commitment by bringing together the academic expertise of faculty members, the technological capabilities of students and the entrepreneurial potential of local communities.',
      'Facilitate the digital onboarding of local vendors and artisans.',
      'Encourage students to participate in practical, experience-based learning.',
      'Promote local products, traditional craftsmanship and women-led enterprises.',
      'Build stronger connections between educational institutions and local businesses.',
      'Create a sustainable model of community engagement and entrepreneurship.',
      'The initiative demonstrates how institutional vision, administrative support and collaborative efforts can transform an idea into a meaningful community development project.',
      'From vision to action, from institution to community – creating opportunities that make a difference.',
    ],
    imageUrl: '/images/secretary-sanjeev-kulkarni.jpeg',
    initials: 'SK',
    accent: 'brand',
  },
  {
    id: 'sandeep-rohamare',
    sectionLabel: "3. FROM THE MANAGING TRUSTEE'S DESK",
    name: 'Sandeep Dada Rohamare',
    title: 'Trustee – K. J. Somaiya College of Arts, Commerce and Science, Kopargaon',
    highlight: 'Carrying Forward a Legacy • Student Innovation & Community Empowerment',
    roleLabel: 'Trustee – Kopargaon Taluka Education Society',
    description:
      'Carrying forward the legacy of Late Sahakar Maharshi Shri K. B. Rohamare (Dada), supporting student innovation, faculty collaboration, and grassroots initiatives that connect local creators with digital commerce.',
    details: [
      'Bridges institutional knowledge with practical application for local artisans, farmers, women entrepreneurs and small businesses.',
      'Encourages collective student-faculty efforts to build sustainable livelihoods.',
      'Commitment: Our legacy is our inspiration. Empowerment is our commitment. Community development is our shared responsibility.',
    ],
    imageUrl: '/images/trustee-sandeep-rohamare.jpeg',
    initials: 'SR',
    accent: 'brand',
  },
  {
    id: 'vijay-thange',
    sectionLabel: "4. FROM THE PRINCIPAL'S DESK",
    name: 'Prof. Dr. Vijay Thange',
    title: 'Principal – K. J. Somaiya College of Arts, Commerce and Science, Kopargaon',
    highlight: 'Education Beyond Classrooms • Entrepreneurship & Social Responsibility',
    roleLabel: 'Principal, K. J. Somaiya College of Arts, Commerce and Science, Kopargaon',
    description:
      'Believes education finds its true purpose when knowledge translates into action, nurturing creativity, leadership, NSS initiatives, and practical entrepreneurship among students.',
    details: [
      'Connects commerce, management, technology, digital marketing and communication with real community needs.',
      'Promotes indigenous products and sustainable community development.',
      'Together, let us take local talent from Mitti to the Marketplace!',
    ],
    imageUrl: '/images/principal-vijay-thange.jpeg',
    initials: 'VT',
    accent: 'gold',
  },
  {
    id: 'ra-jadhav',
    sectionLabel: '5. FROM DREAM TO REALITY — IDEATOR OF MITTI MART',
    name: 'Prof. Dr. R. A. Jadhav',
    title: 'Ideator of Mitti Mart',
    highlight: 'Conceptualised Mitti Mart • Rural Empowerment Meets Digital Era',
    roleLabel: 'Ideator of Mitti Mart',
    description:
      'Conceptualised Mitti Mart around a simple question: why should local talent remain limited to traditional markets when digital technology can connect it to a wider world?',
    details: [
      'Continuing Dada’s Dream: Transforming rural development and self-reliance into digital opportunities.',
      'Local Entrepreneurs: Platform for artisans, farmers, vendors and women-led SHGs.',
      'Students: Practical exposure to digital marketing, website management, entrepreneurship and teamwork.',
      'Community: Discovering locally made products while supporting inclusive economic growth.',
    ],
    imageUrl: '/images/ideator-ra-jadhav.jpeg',
    initials: 'RJ',
    accent: 'brand',
  },
];

const TEAM_VERTICAL_PROFILES: ProfileEntry[] = [
  {
    id: 'vd-somase',
    sectionLabel: '6. THE TEAM BEHIND MITTI MART',
    name: 'Prof. V. D. Somase',
    title: 'Department of Commerce and Management',
    highlight: 'Business Development & Marketplace Coordination • Vendor Engagement',
    roleLabel: 'Business Development and Marketplace Coordination',
    description:
      'Contributes to the business and management aspects of Mitti Mart, including marketplace planning, vendor engagement, product categorisation and coordination of entrepreneurial activities.',
    details: [
      'Aligns vendor onboarding and category structure with practical commerce workflows.',
    ],
    imageUrl: '/images/team-vd-somase.jpeg',
    initials: 'VS',
    accent: 'gold',
  },
  {
    id: 'neha-gurave',
    sectionLabel: '6. THE TEAM BEHIND MITTI MART',
    name: 'Prof. Neha Gurave',
    title: 'Soft Skills Trainer and Training Officer',
    highlight: 'Communication, Capacity Building & Community Engagement',
    roleLabel: 'Communication, Capacity Building and Community Engagement',
    description:
      'Contributes to communication strategies, vendor interaction, soft skills development, training and capacity-building initiatives, supporting effective coordination between students, local entrepreneurs and the wider community.',
    details: [
      'Strengthens entrepreneur readiness and student-community collaboration.',
    ],
    imageUrl: '/images/team-neha-gurave.jpeg',
    initials: 'NG',
    accent: 'brand',
  },
  {
    id: 'oa-dhanwate',
    sectionLabel: '6. THE TEAM BEHIND MITTI MART',
    name: 'Prof. O. A. Dhanwate',
    title: 'Department of Computer Science',
    highlight: 'Technical Support & Digital Integration',
    roleLabel: 'Technical Support and Digital Integration',
    description:
      'Contributes to the technical aspects of the venture, including digital integration, website-related coordination, technical support and platform development.',
    details: [
      'Supports campus-level technical coordination and digital integration guidance.',
    ],
    imageUrl: '/images/team-oa-dhanwate.jpeg',
    initials: 'OD',
    accent: 'brand',
  },
  {
    id: 'rihan-pathan',
    sectionLabel: '6. THE TEAM BEHIND MITTI MART',
    name: 'Rihan Pathan',
    title: 'T.Y. B.Sc. Computer Science (student)',
    highlight: 'Full-Stack Developer of Website — Developed whole MITTI MART website alone.',
    roleLabel: 'Full-Stack Developer of Website — Developed whole MITTI MART website alone.',
    description:
      'Full-Stack Developer of Website — Developed whole MITTI MART website alone, handling frontend UI, backend APIs, database schema, localization, and end-to-end implementation.',
    details: [
      'End-to-end architecture, UI, APIs, database schema, and localization.',
    ],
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

      {/* Name, Designation & Most Imp Highlights Below Photo + View Info Arrow */}
      <div className="border-t border-slate-100 px-6 pt-4 pb-4 text-center">
        <h3 className="text-lg font-extrabold text-ink-900">{item.name}</h3>
        <p className="mt-1 text-xs font-bold italic text-brand-600 sm:text-sm">{item.title}</p>

        <div className="mt-2.5 inline-flex items-center justify-center rounded-xl bg-brand-50/90 px-3.5 py-1.5 text-xs font-bold text-brand-800 ring-1 ring-brand-200/70">
          {item.highlight}
        </div>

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

      {/* Complete Info Revealed on View Info */}
      {expanded && (
        <div className="space-y-3 border-t border-slate-100 bg-slate-50/40 px-6 py-4">
          {item.roleLabel && (
            <div className="rounded-xl bg-gold-50/90 px-3.5 py-2 text-xs text-ink-900">
              <span className="font-extrabold text-gold-600">Role: </span>
              <span className="font-medium">{item.roleLabel}</span>
            </div>
          )}

          <p className="text-sm leading-relaxed text-ink-600">{item.description}</p>

          {item.details.length > 0 && (
            <ul className="space-y-1.5 border-t border-slate-200/70 pt-3 text-xs leading-relaxed text-ink-700 sm:text-sm">
              {item.details.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          )}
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
            Mitti Mart is a digital marketplace envisioned to connect the traditional skills,
            creativity and entrepreneurial spirit of local vendors, artisans, farmers, self-help
            groups and small business owners with digital commerce. Inspired by Vocal for Local, we
            aim to promote indigenous products, empower local entrepreneurs who cannot easily come
            onto big online platforms, and bring education, technology, innovation and social
            responsibility together.
          </p>
          <div className="rounded-2xl border border-gold-500/30 bg-gold-50/70 px-4 py-3 text-xs font-semibold text-ink-900 sm:text-sm">
            <span className="font-extrabold text-gold-700">Our Belief: </span>
            Every product has a story, every artisan has a skill, and every local business deserves
            recognition.
          </div>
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
              Transforming local talent into digital opportunities and local entrepreneurship into
              sustainable livelihoods — preserving traditional craftsmanship and empowering local
              communities.
            </p>
          </div>
        </section>

        {/* Vertical Sequence: K.B. Rohamare -> Ashokrao Rohamare -> Sanjeev Kulkarni -> Sandeep Dada Rohamare -> Vijay Thange -> Jadhav Sir */}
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

        {/* OUR PROMISE */}
        <section className="rounded-3xl border border-slate-200 bg-surface p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-2 text-brand-700">
            <Sparkles className="h-5 w-5 text-gold-600" />
            <h2 className="text-lg font-extrabold tracking-wide">OUR PROMISE</h2>
          </div>
          <p className="mt-1 text-sm font-semibold text-ink-900">
            Local Skills. Digital Opportunities. Collective Growth.
          </p>
          <ul className="mt-4 grid gap-2.5 text-sm text-ink-600 sm:grid-cols-2">
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
              <span>Promoting local products and indigenous craftsmanship.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
              <span>Supporting rural artisans, vendors and small entrepreneurs.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
              <span>Encouraging women-led businesses and self-help groups.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
              <span>Creating practical learning opportunities for students.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
              <span>Connecting traditional skills with modern technology.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
              <span>Encouraging entrepreneurship and sustainable livelihoods.</span>
            </li>
          </ul>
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