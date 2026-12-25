import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  HeartHandshake,
  Target,
} from 'lucide-react';
import MittiMartLogo from '../components/MittiMartLogo';

type ContentBlock =
  | { type: 'paragraph'; text: string; italic?: boolean }
  | { type: 'subheading'; text: string }
  | { type: 'highlight'; text: string }
  | { type: 'point'; title: string; paragraphs: string[] }
  | { type: 'bullets'; items: { boldPrefix?: string; text: string }[] };

interface ProfileEntry {
  id: string;
  sectionLabel: string;
  name: string;
  title: string;
  highlight: string;
  roleLabel?: string;
  blocks: ContentBlock[];
  imageUrl: string;
  initials: string;
  accent: 'brand' | 'gold';
}

const VERTICAL_PROFILES: ProfileEntry[] = [
  {
    id: 'ktes-legacy',
    sectionLabel: '1. THE LEGACY THAT INSPIRES US',
    name: 'Kopargaon Taluka Education Society',
    title: 'Empowering Rural Minds Since 1964',
    highlight: 'A vision that began with education and continues through empowerment.',
    imageUrl: '/images/KJS.jpg',
    initials: 'KT',
    accent: 'brand',
    blocks: [
      {
        type: 'paragraph',
        text: 'Established in 1964, Kopargaon Taluka Education Society was founded with a noble vision to make quality education accessible to rural communities and create opportunities for social, educational and economic development.',
      },
      {
        type: 'paragraph',
        text: 'The society was established through the visionary initiative of Late Sahakar Maharshi Shri K. B. Rohamare, fondly remembered as Dada, with the generous financial support of Padma Bhushan Late Shri K. J. Somaiya and the contribution of land by Late Shri Mohaniraj Korhalkar.',
      },
      {
        type: 'paragraph',
        text: 'The establishment of the society was not merely the beginning of an educational institution; it was the beginning of a transformative movement for rural society.',
      },
      {
        type: 'paragraph',
        text: 'At a time when access to quality education was limited in many rural regions, the founders believed that children from villages deserved opportunities to learn, progress and achieve their aspirations. They recognised that education was the strongest instrument through which individuals could overcome limitations, families could improve their circumstances and communities could move towards a brighter future.',
      },
      {
        type: 'paragraph',
        text: 'Their belief was deeply rooted in the understanding that an educated individual could become an agent of change and that an empowered community could contribute to the progress of the entire nation.',
      },
      {
        type: 'paragraph',
        text: 'The founding philosophy extended beyond classrooms, buildings and academic qualifications. It was about creating a society based on knowledge, values, self-reliance, cooperation, dignity and equal opportunities.',
      },
      {
        type: 'paragraph',
        text: 'Over the years, this vision has continued to inspire generations of students, teachers, administrators and social contributors.',
      },
      {
        type: 'paragraph',
        text: 'Today, as the world enters an era of digital transformation, the same philosophy finds new meaning through initiatives that connect education with entrepreneurship, technology and community development.',
      },
      {
        type: 'paragraph',
        text: 'Mitti Mart is one such expression of this continuing legacy.',
      },
      {
        type: 'paragraph',
        text: 'It carries forward the belief that educational institutions must not only educate individuals but also empower them to create opportunities for others.',
      },
      {
        type: 'paragraph',
        text: 'It connects the intellectual resources of an educational institution with the skills and aspirations of the local community, creating a bridge between classroom learning and real-world development.',
      },
      {
        type: 'paragraph',
        text: 'The journey that began with educating rural minds now finds another meaningful expression in empowering skilled hands, supporting local entrepreneurs and opening digital doors for those whose talent deserves wider recognition.',
      },
      {
        type: 'highlight',
        text: 'The foundation was laid through education. The journey continues through empowerment. The future will be strengthened through innovation.',
      },
    ],
  },
  {
    id: 'kb-rohamare',
    sectionLabel: '2. THE VISIONARY WHO BELIEVED IN RURAL TRANSFORMATION',
    name: 'Late Sahakar Maharshi Shri K. B. Rohamare (Dada)',
    title: 'A Legacy Rooted in Education, Cooperation and Village Development',
    highlight: 'Education for Transformation • Empowerment through Opportunities • Collective Growth',
    imageUrl: '/images/rohamare-dada.png',
    initials: 'KR',
    accent: 'gold',
    blocks: [
      {
        type: 'paragraph',
        text: 'Great leaders do not simply dream of a better society; they recognise the potential of ordinary people and create opportunities that enable them to achieve extraordinary things.',
      },
      {
        type: 'paragraph',
        text: 'Late Sahakar Maharshi Shri K. B. Rohamare, fondly remembered as Dada, was a visionary social leader who believed in the strength of rural communities and the transformative power of education, cooperation and collective progress.',
      },
      {
        type: 'paragraph',
        text: 'His vision was rooted in a deep understanding of rural life and the challenges faced by ordinary people. He recognised that the true development of villages would be possible only when their people were educated, empowered, economically independent and given opportunities to participate in the progress of society.',
      },
      {
        type: 'paragraph',
        text: 'For Dada, education was never merely about acquiring degrees. It was about developing awareness, building confidence, nurturing values and creating the ability to stand independently.',
      },
      {
        type: 'paragraph',
        text: 'He understood that when an individual becomes educated, a family becomes stronger; when families become stronger, communities progress; and when communities progress, the entire region moves towards development.',
      },
      {
        type: 'paragraph',
        text: 'His vision extended beyond institutional boundaries. He believed in creating an ecosystem where knowledge, cooperation and opportunities could work together to transform rural society.',
      },
      {
        type: 'paragraph',
        text: 'His progressive philosophy can be understood through three important principles:',
      },
      {
        type: 'point',
        title: '1. Education for Transformation',
        paragraphs: [
          'Making education accessible and using knowledge as the foundation for individual growth, social awareness and collective progress.',
          'He believed that educational opportunities could change the direction of generations and that no individual should be deprived of the opportunity to learn and develop simply because of their rural background.',
        ],
      },
      {
        type: 'point',
        title: '2. Empowerment through Opportunities',
        paragraphs: [
          'Encouraging individuals to recognise their abilities, develop their skills, become self-reliant and contribute meaningfully to society.',
          'He understood that empowerment becomes meaningful when people are not merely dependent on opportunities created by others but become capable of creating opportunities for themselves.',
        ],
      },
      {
        type: 'point',
        title: '3. Village Development through Collective Growth',
        paragraphs: [
          'Promoting inclusive development by recognising local potential, encouraging cooperation and bringing people together for a shared purpose.',
          'He believed that the strength of a village lies in its people, their skills, their collective efforts and their ability to work towards a common future.',
        ],
      },
      {
        type: 'paragraph',
        text: "The most remarkable aspect of Dada's vision was his belief that rural communities should never be considered less capable of progress. With the right opportunities, guidance and institutional support, they could become powerful contributors to the development of society.",
      },
      {
        type: 'subheading',
        text: 'The Continuing Relevance of His Vision',
      },
      {
        type: 'paragraph',
        text: 'The world has changed considerably since the establishment of Kopargaon Taluka Education Society. The nature of opportunities has evolved, technology has transformed communication and digital platforms have opened new avenues for economic participation.',
      },
      {
        type: 'paragraph',
        text: 'However, the fundamental need for education, empowerment and self-reliance remains unchanged.',
      },
      {
        type: 'paragraph',
        text: 'Today, the ideals that inspired Dada can be carried forward through new forms of community development.',
      },
      {
        type: 'paragraph',
        text: "If education was the instrument of empowerment in his time, digital literacy, entrepreneurship and access to wider markets can become powerful instruments of empowerment in today's world.",
      },
      {
        type: 'paragraph',
        text: 'Mitti Mart is a meaningful step in this direction.',
      },
      {
        type: 'paragraph',
        text: 'It seeks to bring local artisans, farmers, vendors, women entrepreneurs and small business owners into the digital marketplace, giving their skills and products an opportunity to reach beyond geographical boundaries.',
      },
      {
        type: 'paragraph',
        text: 'It reflects the same belief that rural people possess immense potential and that meaningful development begins when this potential receives the right platform.',
      },
      {
        type: 'highlight',
        text: 'His vision gave direction to generations. His legacy continues to inspire possibilities. His ideals remain relevant in every effort that empowers people and strengthens communities.',
      },
      {
        type: 'subheading',
        text: "From Dada's Vision to a Broader Institutional Responsibility",
      },
      {
        type: 'paragraph',
        text: 'A great legacy is not preserved merely by remembering the past; it is preserved by carrying its purpose forward.',
      },
      {
        type: 'paragraph',
        text: 'The responsibility of every succeeding generation is to understand the spirit of that vision, adapt it to changing circumstances and create new opportunities for society.',
      },
      {
        type: 'paragraph',
        text: 'This continuing journey of institutional leadership finds a broader expression through the vision of Ashokrao Karbhari Rohamare (Anna), Chairman of Kopargaon Taluka Education Society.',
      },
    ],
  },
  {
    id: 'ashokrao-rohamare',
    sectionLabel: 'EXPANDING THE VISION, ENRICHING THE LEGACY',
    name: 'Ashokrao Karbhari Rohamare (Anna)',
    title: 'Chairman, Kopargaon Taluka Education Society',
    highlight: 'Ashokrao Karbhari Rohamare (Anna) – Expanding the Vision, Enriching the Legacy',
    imageUrl: '/images/chairman-ashokrao-rohamare.jpg',
    initials: 'AR',
    accent: 'gold',
    blocks: [
      {
        type: 'paragraph',
        text: 'A visionary foundation becomes stronger when it is nurtured with progressive thinking and expanded to meet the aspirations of changing generations.',
      },
      {
        type: 'paragraph',
        text: 'Ashokrao Karbhari Rohamare (Anna) carries forward the founding ideals of Late Sahakar Maharshi Shri K. B. Rohamare (Dada) with a broader outlook towards institutional growth, educational excellence, social responsibility and inclusive community development.',
      },
      {
        type: 'paragraph',
        text: 'The vision of Anna can be seen as an evolution of the original philosophy of rural empowerment – moving from providing educational opportunities towards creating a wider ecosystem of opportunities through education, innovation, entrepreneurship, technology and institutional collaboration.',
      },
      {
        type: 'paragraph',
        text: "The role of educational institutions in today's world is much larger than imparting academic knowledge. They must prepare students for emerging challenges, nurture entrepreneurial thinking, encourage innovation and become meaningful contributors to the social and economic development of their surrounding communities.",
      },
      {
        type: 'paragraph',
        text: 'This broader understanding of institutional responsibility gives initiatives like Mitti Mart their relevance.',
      },
      {
        type: 'subheading',
        text: "The broader dimensions of Anna's vision include:",
      },
      {
        type: 'point',
        title: '1. Strengthening Institutions as Centres of Social Transformation',
        paragraphs: [
          'An educational institution must not function in isolation from the society around it. It must become a centre where knowledge is converted into action and institutional resources are used to address real community needs.',
          'Mitti Mart reflects this approach by connecting the academic strengths of the college with the entrepreneurial potential of the local community.',
        ],
      },
      {
        type: 'point',
        title: '2. Moving from Academic Achievement to Opportunity Creation',
        paragraphs: [
          'Education must prepare students not only to seek employment but also to identify opportunities, develop ideas and create value for society.',
          'Encouraging innovation, entrepreneurship, practical learning and problem-solving can help develop confident individuals who contribute to economic growth.',
          'Mitti Mart provides students with an opportunity to understand business operations, digital marketplaces and entrepreneurship through practical participation.',
        ],
      },
      {
        type: 'point',
        title: '3. Connecting Rural Potential with Emerging Opportunities',
        paragraphs: [
          'The talent of rural communities should never remain restricted by geographical boundaries.',
          'Artisans, farmers, women entrepreneurs and small business owners possess valuable skills and resources. What they often need is greater visibility, appropriate guidance and access to wider markets.',
          'Mitti Mart seeks to connect this local potential with the possibilities of digital commerce.',
        ],
      },
      {
        type: 'point',
        title: '4. Encouraging Inclusive and Participative Development',
        paragraphs: [
          'Development becomes meaningful when opportunities reach different sections of society.',
          'Women-led self-help groups, small vendors, traditional artisans, farmers and emerging entrepreneurs must become active participants in economic progress.',
          'By encouraging their participation, Mitti Mart aspires to contribute to a more inclusive and self-reliant local economy.',
        ],
      },
      {
        type: 'point',
        title: '5. Preparing Institutions for a Changing Future',
        paragraphs: [
          'The future belongs to institutions that respect their heritage while embracing innovation.',
          'Technology integration, skill development, interdisciplinary collaboration and entrepreneurial initiatives can strengthen the relevance of educational institutions in a rapidly changing world.',
          'Mitti Mart represents this combination of institutional heritage and contemporary thinking.',
        ],
      },
      {
        type: 'paragraph',
        text: 'The broader vision of Anna gives renewed relevance to the founding ideals of Dada. It reminds us that the responsibility of an institution is not simply to continue its journey but to continually expand its contribution to society.',
      },
    ],
  },
  {
    id: 'sanjeev-kulkarni',
    sectionLabel: 'TRANSLATING VISION INTO RELEVANCE AND IMPLEMENTATION',
    name: 'Adv. Sanjeev Kulkarni',
    title: 'Secretary, Kopargaon Taluka Education Society',
    highlight: 'Adv. Sanjeev Kulkarni – Translating Vision into Relevance and Implementation',
    imageUrl: '/images/secretary-sanjeev-kulkarni.jpg',
    initials: 'SK',
    accent: 'brand',
    blocks: [
      {
        type: 'paragraph',
        text: 'A vision becomes truly impactful when it finds direction through thoughtful planning, meaningful coordination and effective implementation.',
      },
      {
        type: 'paragraph',
        text: 'While visionary leadership provides direction and institutional aspirations establish the purpose, the real transformation happens when these ideals are translated into practical initiatives that respond to the needs of society.',
      },
      {
        type: 'paragraph',
        text: 'In this context, Adv. Sanjeev Kulkarni, Secretary of Kopargaon Taluka Education Society, represents an important dimension of connecting institutional vision with its practical relevance and implementation.',
      },
      {
        type: 'paragraph',
        text: 'Inspired by the foundational ideals of Late Sahakar Maharshi Shri K. B. Rohamare (Dada) and aligned with the broader institutional vision of Ashokrao Karbhari Rohamare (Anna), the implementation-oriented approach seeks to make institutional aspirations meaningful through action.',
      },
      {
        type: 'paragraph',
        text: 'The relevance of leadership lies in recognising the changing needs of society, encouraging purposeful initiatives and ensuring that institutional knowledge and capabilities are connected with opportunities that benefit people.',
      },
      {
        type: 'paragraph',
        text: 'Mitti Mart reflects this very philosophy.',
      },
      {
        type: 'paragraph',
        text: 'It is an example of how the ideals of rural empowerment can be translated into a contemporary initiative that connects education, technology, entrepreneurship and community development.',
      },
      {
        type: 'subheading',
        text: 'The vision-to-implementation dimension finds expression through:',
      },
      {
        type: 'point',
        title: '1. Converting Ideas into Meaningful Initiatives',
        paragraphs: [
          'Every progressive idea requires a practical pathway.',
          'Identifying opportunities, encouraging innovation, coordinating efforts and creating an environment for meaningful execution are essential for turning aspirations into outcomes.',
          'Mitti Mart represents such an effort to transform the idea of local empowerment into a digital platform.',
        ],
      },
      {
        type: 'point',
        title: '2. Connecting Institutional Knowledge with Community Needs',
        paragraphs: [
          'Educational institutions possess intellectual resources, skilled faculty members, talented students and technological capabilities.',
          'When these strengths are directed towards genuine community requirements, education becomes a powerful instrument of social and economic development.',
          'Mitti Mart brings these resources together to support local entrepreneurs and strengthen their digital presence.',
        ],
      },
      {
        type: 'point',
        title: '3. Encouraging Interdisciplinary Collaboration',
        paragraphs: [
          'Modern challenges require collective thinking and the integration of different areas of expertise.',
          'Commerce, management, technology, communication and entrepreneurship must work together to create practical solutions.',
          'Mitti Mart demonstrates how faculty members and students from different disciplines can collaborate towards a shared objective.',
        ],
      },
      {
        type: 'point',
        title: '4. Making Development Relevant to the Grassroots',
        paragraphs: [
          'The true measure of an initiative lies in the lives it touches.',
          'Local artisans, farmers, small vendors and women-led enterprises often possess the potential to grow but need opportunities to access wider markets.',
          'Mitti Mart seeks to make institutional efforts relevant to these grassroots aspirations by providing a digital platform for visibility and business opportunities.',
        ],
      },
      {
        type: 'point',
        title: '5. Encouraging a Culture of Implementation and Accountability',
        paragraphs: [
          'Sustainable initiatives require continuity, coordination, responsibility and collective commitment.',
          'Encouraging students and faculty members to take ownership of real-world projects helps build an institutional culture where ideas are not simply discussed but are developed into meaningful outcomes.',
        ],
      },
      {
        type: 'subheading',
        text: 'A Collective Journey of Vision and Purpose',
      },
      {
        type: 'paragraph',
        text: "The journey from Dada's founding ideals to the broader institutional outlook of Anna and the implementation-oriented approach of Adv. Sanjeev Kulkarni represents the continuity of a shared commitment towards rural empowerment.",
      },
      {
        type: 'bullets',
        items: [
          {
            boldPrefix: 'Late Sahakar Maharshi Shri K. B. Rohamare (Dada)',
            text: 'established the foundation of educational empowerment, cooperation and rural development.',
          },
          {
            boldPrefix: 'Ashokrao Karbhari Rohamare (Anna)',
            text: 'broadens this legacy through a vision of institutional growth, inclusive development and opportunities for future generations.',
          },
          {
            boldPrefix: 'Adv. Sanjeev Kulkarni',
            text: 'connects this broader vision with relevance, coordination and meaningful implementation.',
          },
        ],
      },
      {
        type: 'paragraph',
        text: 'Together, these dimensions reinforce the philosophy that educational institutions must remain connected with the aspirations of society and contribute to its progress.',
      },
      {
        type: 'paragraph',
        text: 'Mitti Mart is one meaningful expression of this continuing journey.',
      },
      {
        type: 'highlight',
        text: "Dada's vision inspires us. Anna's broader vision guides our aspirations. Adv. Sanjeev Kulkarni's implementation-oriented approach strengthens the journey from thought to action. Our collective efforts seek to carry this legacy forward.",
      },
      {
        type: 'paragraph',
        text: 'From educating minds to empowering hands – creating opportunities for a stronger and self-reliant society.',
        italic: true,
      },
    ],
  },
  {
    id: 'sandeep-rohamare',
    sectionLabel: "3. FROM THE MANAGING TRUSTEE'S DESK",
    name: 'Shri Sandipji Rohamare',
    title: 'Managing Trustee, Kopargaon Taluka Education Society',
    highlight: 'Carrying Forward a Legacy, Creating New Possibilities',
    imageUrl: '/images/trustee-sandeep-rohamare.jpeg',
    initials: 'SR',
    accent: 'brand',
    blocks: [
      {
        type: 'subheading',
        text: 'Message from the Managing Trustee',
      },
      {
        type: 'paragraph',
        text: 'The true strength of an educational institution lies in its ability to contribute meaningfully to society. At Kopargaon Taluka Education Society, our vision has always been to make education a catalyst for individual growth, community development and social transformation.',
      },
      {
        type: 'paragraph',
        text: 'Inspired by the ideals of our visionary founder, Late Sahakar Maharshi Shri K. B. Rohamare (Dada), we believe that education must extend beyond academic boundaries and create opportunities for people to become confident, capable and self-reliant.',
      },
      {
        type: 'paragraph',
        text: "As society evolves, the role of educational institutions must also evolve. Today's world offers new opportunities through technology, digital platforms, innovation and entrepreneurship. It is our responsibility to ensure that the benefits of this transformation reach rural communities and local entrepreneurs.",
      },
      {
        type: 'paragraph',
        text: 'Mitti Mart is a meaningful initiative that reflects this philosophy.',
      },
      {
        type: 'paragraph',
        text: 'It seeks to connect local artisans, farmers, vendors, women entrepreneurs and small business owners of Kopargaon Taluka with the emerging opportunities of the digital world.',
      },
      {
        type: 'paragraph',
        text: 'What makes this initiative particularly valuable is the involvement of our students and faculty members in addressing a real community need. It creates a bridge between institutional knowledge and practical application while encouraging entrepreneurship, innovation, teamwork and social responsibility.',
      },
      {
        type: 'paragraph',
        text: 'Through such initiatives, students learn that education is not limited to acquiring knowledge for personal advancement. It is also about using that knowledge to create opportunities, solve problems and contribute to the progress of others.',
      },
      {
        type: 'paragraph',
        text: 'I appreciate the collective efforts of the faculty team, students and everyone associated with this venture.',
      },
      {
        type: 'paragraph',
        text: 'I hope Mitti Mart grows into a sustainable platform that gives local talent the recognition and opportunities it deserves and becomes a meaningful contributor to the economic development of Kopargaon Taluka.',
      },
      {
        type: 'paragraph',
        text: 'May this initiative inspire more young minds to think innovatively, more entrepreneurs to embrace new opportunities and more communities to participate in collective progress.',
      },
      {
        type: 'highlight',
        text: 'Our legacy is our inspiration. Empowerment is our commitment. Community development is our shared responsibility.',
      },
    ],
  },
  {
    id: 'vijay-thange',
    sectionLabel: "4. FROM THE PRINCIPAL'S DESK",
    name: 'Prof. Dr. Vijay Thange',
    title: 'Principal, K. J. Somaiya College of Arts, Commerce and Science, Kopargaon',
    highlight: 'Education Beyond Classrooms – Creating Opportunities Through Innovation',
    imageUrl: '/images/principal-vijay-thange.jpeg',
    initials: 'VT',
    accent: 'gold',
    blocks: [
      {
        type: 'subheading',
        text: 'Message from the Principal',
      },
      {
        type: 'paragraph',
        text: 'Education finds its true purpose when knowledge translates into action and learning creates a positive impact on society.',
      },
      {
        type: 'paragraph',
        text: 'At K. J. Somaiya College, Kopargaon, we believe in nurturing not only academic excellence but also creativity, leadership, entrepreneurship, innovation and social responsibility among our students.',
      },
      {
        type: 'paragraph',
        text: 'The changing educational landscape demands that students develop capabilities beyond their prescribed curriculum. They must be encouraged to think critically, communicate effectively, understand business environments, explore technology and develop the confidence to take initiative.',
      },
      {
        type: 'paragraph',
        text: 'Through various institutional activities, skill development initiatives, NSS programmes, entrepreneurship-related activities and student engagement opportunities, we encourage our learners to connect classroom knowledge with real-world experiences.',
      },
      {
        type: 'highlight',
        text: 'Mitti Mart is a meaningful extension of this educational philosophy.',
      },
      {
        type: 'paragraph',
        text: 'This initiative aims to establish a digital connection between local artisans, vendors, farmers, self-help groups and small entrepreneurs of Kopargaon Taluka and potential customers.',
      },
      {
        type: 'paragraph',
        text: 'It also provides students with an opportunity to apply their knowledge of commerce, management, technology, digital marketing and communication to address a genuine community need.',
      },
      {
        type: 'paragraph',
        text: 'By participating in this initiative, students can understand how a business idea develops into a marketplace, how products are presented, how customers are approached and how digital technology can support entrepreneurial activities.',
      },
      {
        type: 'paragraph',
        text: 'At the same time, local entrepreneurs receive an opportunity to explore online visibility and understand the possibilities of digital commerce.',
      },
      {
        type: 'paragraph',
        text: 'We envision Mitti Mart as more than an online marketplace. It is a platform to recognise local talent, promote indigenous products, encourage entrepreneurship and support sustainable community development.',
      },
      {
        type: 'paragraph',
        text: 'I appreciate the vision of the ideator, the guidance of the institutional leadership, the efforts of the faculty members and the enthusiasm of our students in bringing this initiative to life.',
      },
      {
        type: 'paragraph',
        text: 'Let us join hands to celebrate local talent, encourage local enterprise and create a stronger, self-reliant community.',
      },
      {
        type: 'highlight',
        text: 'Together, let us take local talent from Mitti to the Marketplace!',
      },
    ],
  },
  {
    id: 'ra-jadhav',
    sectionLabel: '5. FROM DREAM TO REALITY',
    name: 'Prof. Dr. R. A. Jadhav',
    title: 'Conceptualised by Prof. Dr. R. A. Jadhav – Ideator of Mitti Mart',
    highlight: 'A Vision Reimagined. A Dream Transformed into Digital Opportunities.',
    imageUrl: '/images/ideator-ra-jadhav.jpeg',
    initials: 'RJ',
    accent: 'brand',
    blocks: [
      {
        type: 'paragraph',
        text: 'Every meaningful transformation begins with a thought, and every great initiative draws inspiration from a vision.',
      },
      {
        type: 'paragraph',
        text: 'The foundation of Mitti Mart lies in the progressive ideals and dreams of Late Sahakar Maharshi Shri K. B. Rohamare (Dada), whose philosophy of rural development, education, cooperation and self-reliance continues to guide the institutional journey.',
      },
      {
        type: 'paragraph',
        text: 'Dada envisioned the holistic development of rural communities through education, cooperation and collective progress. He believed that villages could prosper when their people were empowered with knowledge, opportunities and the means to improve their livelihoods.',
      },
      {
        type: 'paragraph',
        text: 'His vision was not limited to providing education; it was about creating a society where individuals could recognise their potential, develop their skills and become active contributors to rural development.',
      },
      {
        type: 'paragraph',
        text: 'The continuation and expansion of this philosophy through the institutional vision of Chairman Ashokrao Karbhari Rohamare (Anna) and the implementation-oriented role of Secretary Adv. Sanjeev Kulkarni provide a broader context for translating these ideals into contemporary opportunities.',
      },
      {
        type: 'paragraph',
        text: 'Today, the world has changed. Technology has opened new doors, and digital platforms have created opportunities that were once beyond the reach of rural entrepreneurs.',
      },
      {
        type: 'paragraph',
        text: 'Yet, a fundamental question remains:',
      },
      {
        type: 'paragraph',
        text: 'Why should the talent, creativity and entrepreneurial potential of our local people remain limited to traditional markets when digital technology can connect them to a much wider world?',
        italic: true,
      },
      {
        type: 'paragraph',
        text: 'This thought became the foundation of Mitti Mart.',
      },
      {
        type: 'paragraph',
        text: 'Conceptualised by Prof. Dr. R. A. Jadhav, the idea emerged from the desire to connect local talent with digital possibilities and bring the strengths of the educational institution closer to the needs of the community.',
      },
      {
        type: 'paragraph',
        text: 'It is an effort to convert a simple but powerful thought into a meaningful initiative – providing local entrepreneurs with a platform while giving students the opportunity to learn through practical participation.',
      },
      {
        type: 'paragraph',
        text: 'Mitti Mart is therefore not merely a technological concept. It represents an educational, entrepreneurial and social vision that brings together the institution, students and the local community.',
      },
      {
        type: 'subheading',
        text: 'The Vision Behind Mitti Mart',
      },
      {
        type: 'point',
        title: "1. Continuing Dada's Dream",
        paragraphs: [
          'Transforming the ideals of rural development and self-reliance into meaningful opportunities in the digital age.',
        ],
      },
      {
        type: 'point',
        title: '2. Empowering Local Entrepreneurs',
        paragraphs: [
          'Giving artisans, farmers, vendors and women-led businesses a platform to showcase their products and connect with potential customers.',
        ],
      },
      {
        type: 'point',
        title: '3. Bridging the Digital Divide',
        paragraphs: [
          'Helping traditional businesses explore the possibilities of online visibility, digital promotion and e-commerce.',
        ],
      },
      {
        type: 'point',
        title: '4. Learning Through Real Experiences',
        paragraphs: [
          'Providing students with practical exposure to entrepreneurship, technology, marketing, business management and communication.',
        ],
      },
      {
        type: 'point',
        title: '5. Building an Inclusive Economy',
        paragraphs: [
          'Encouraging local participation, collective growth and sustainable livelihood opportunities.',
        ],
      },
      {
        type: 'subheading',
        text: 'Mitti Mart Brings Together Three Important Stakeholders',
      },
      {
        type: 'point',
        title: '1. Local Entrepreneurs – A Platform for Growth',
        paragraphs: [
          'Artisans, vendors, farmers, women-led self-help groups and small business owners are at the heart of Mitti Mart.',
          'Their products represent years of experience, traditional knowledge, creativity and hard work.',
          'Mitti Mart seeks to provide them with an opportunity to showcase their products, improve their visibility and explore new avenues of business development.',
          'It is an effort to ensure that their talent receives recognition and their entrepreneurial aspirations find a wider platform.',
        ],
      },
      {
        type: 'point',
        title: '2. Students – Learning Beyond Textbooks',
        paragraphs: [
          'Mitti Mart provides students with a valuable opportunity to participate in a real-world initiative.',
          'By working on a practical digital marketplace, they can gain exposure to website management, digital marketing, product presentation, business communication, vendor coordination, customer engagement and entrepreneurial thinking.',
          'It allows them to understand that education becomes more meaningful when knowledge is applied to solve actual problems.',
          'It also nurtures confidence, teamwork, leadership and a sense of responsibility towards society.',
        ],
      },
      {
        type: 'point',
        title: '3. Community – Growing Together',
        paragraphs: [
          'Consumers get an opportunity to discover and support locally made products, while local businesses gain visibility and opportunities for growth.',
          'The platform encourages people to recognise the value of local craftsmanship, support small entrepreneurs and participate in strengthening the local economy.',
          'It promotes a culture in which community development becomes a shared responsibility.',
        ],
      },
      {
        type: 'subheading',
        text: 'More Than a Marketplace – A Movement of Possibilities',
      },
      {
        type: 'paragraph',
        text: 'Mitti Mart represents the coming together of education, technology, innovation and social responsibility.',
      },
      {
        type: 'paragraph',
        text: 'It is not merely about selling products online. It is about recognising the hands behind every creation, preserving traditional skills, celebrating local identities and creating opportunities for those who deserve a bigger platform.',
      },
      {
        type: 'paragraph',
        text: 'It is about giving traditional entrepreneurship a contemporary direction without losing its cultural roots.',
      },
      {
        type: 'paragraph',
        text: 'It is about students discovering their abilities through real experiences.',
      },
      {
        type: 'paragraph',
        text: 'It is about local entrepreneurs gaining the confidence to embrace technology.',
      },
      {
        type: 'paragraph',
        text: 'And above all, it is about demonstrating that rural communities do not lack talent; they need access, visibility, guidance and opportunities.',
      },
      {
        type: 'highlight',
        text: 'A dream rooted in the soil. An idea inspired by a legacy. A vision broadened through leadership. An initiative strengthened through implementation. A platform powered by technology. A future built through collective efforts.',
      },
    ],
  },
];

const TEAM_VERTICAL_PROFILES: ProfileEntry[] = [
  {
    id: 'vd-somase',
    sectionLabel: 'THE TEAM BEHIND MITTI MART',
    name: 'Prof. V. D. Somase',
    title: 'Business Development and Marketplace Coordination',
    highlight: 'Business Development and Marketplace Coordination',
    roleLabel: 'Business Development and Marketplace Coordination',
    imageUrl: '/images/team-vd-somase.jpeg',
    initials: 'VS',
    accent: 'gold',
    blocks: [
      {
        type: 'paragraph',
        text: 'Contributes to the business and management aspects of Mitti Mart, including marketplace planning, vendor engagement, product categorisation and coordination of entrepreneurial activities.',
      },
      {
        type: 'paragraph',
        text: 'His role supports the development of an organised marketplace structure and strengthens the connection between local entrepreneurs and potential customers.',
      },
    ],
  },
  {
    id: 'neha-gurave',
    sectionLabel: 'THE TEAM BEHIND MITTI MART',
    name: 'Prof. N. A. Gurave',
    title: 'Communication, Capacity Building and Community Engagement',
    highlight: 'Communication, Capacity Building and Community Engagement',
    roleLabel: 'Communication, Capacity Building and Community Engagement',
    imageUrl: '/images/team-neha-gurave.jpeg',
    initials: 'NG',
    accent: 'brand',
    blocks: [
      {
        type: 'paragraph',
        text: 'Contributes to communication strategies, vendor interaction, soft skills development, training and capacity-building initiatives.',
      },
      {
        type: 'paragraph',
        text: 'Supports effective coordination between students, local entrepreneurs and the wider community.',
      },
      {
        type: 'paragraph',
        text: 'An important focus is to encourage confidence, effective communication, professional interaction and awareness of the opportunities available through digital platforms.',
      },
    ],
  },
  {
    id: 'oa-dhanwate',
    sectionLabel: 'THE TEAM BEHIND MITTI MART',
    name: 'Prof. O. A. Dhanwate',
    title: 'Technical Support and Digital Integration',
    highlight: 'Technical Support and Digital Integration',
    roleLabel: 'Technical Support and Digital Integration',
    imageUrl: '/images/team-oa-dhanwate.jpeg',
    initials: 'OD',
    accent: 'brand',
    blocks: [
      {
        type: 'paragraph',
        text: 'Contributes to the technical aspects of the venture, including digital integration, website-related coordination, technical support and platform development.',
      },
      {
        type: 'paragraph',
        text: 'Supports the integration of technology with the business requirements of the initiative.',
      },
    ],
  },
  {
    id: 'rihan-pathan',
    sectionLabel: 'THE TEAM BEHIND MITTI MART',
    name: 'Rihan Pathan',
    title: 'T.Y. B.Sc. Computer Science',
    highlight: 'Website Developer',
    roleLabel: 'Website Developer and Technical Implementation Developed Mitti Mart Web Application ALone',
    imageUrl: '/images/team-rihan-pathan.jpeg',
    initials: 'RP',
    accent: 'gold',
    blocks: [
      {
        type: 'paragraph',
        text: 'Responsible for website development and technical implementation, translating the Mitti Mart concept into a functional digital platform.',
      },
      {
        type: 'paragraph',
        text: 'His contribution reflects the importance of student innovation and the practical application of technical knowledge in addressing community needs and Development .',
      },
    ],
  },
];

const PROMISE_ITEMS = [
  {
    title: 'Promoting Local Products and Indigenous Craftsmanship',
    description:
      'Recognising the value of locally produced goods, traditional skills and indigenous creativity.',
  },
  {
    title: 'Supporting Rural Artisans, Vendors and Small Entrepreneurs',
    description:
      'Providing a digital platform that can help local producers improve their visibility and explore wider markets.',
  },
  {
    title: 'Encouraging Women-led Businesses and Self-help Groups',
    description:
      'Supporting the participation of women entrepreneurs by creating opportunities to showcase their products, develop confidence and explore new business possibilities.',
  },
  {
    title: 'Creating Practical Learning Opportunities for Students',
    description:
      'Connecting academic knowledge with practical experiences in entrepreneurship, technology, communication and business management.',
  },
  {
    title: 'Connecting Traditional Skills with Modern Technology',
    description:
      'Helping traditional businesses understand and embrace digital opportunities while preserving the uniqueness of their products and craftsmanship.',
  },
  {
    title: 'Encouraging Entrepreneurship and Sustainable Livelihoods',
    description:
      'Promoting an environment where creativity, enterprise and innovation can contribute to long-term economic growth.',
  },
  {
    title: 'Strengthening the Local Economy',
    description:
      'Encouraging consumers to value local products and participate in the growth of their own community.',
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

      {/* Name, Designation & MIMP Highlight + Toggle */}
      <div className="border-t border-slate-100 px-6 pt-4 pb-4 text-center">
        <h3 className="text-lg font-extrabold text-ink-900">{item.name}</h3>
        <p className="mt-1 text-xs font-bold italic text-brand-600 sm:text-sm">{item.title}</p>

        <div className="mt-2.5 inline-flex items-center justify-center rounded-xl bg-gold-50 px-3.5 py-1.5 text-xs font-extrabold text-ink-900 ring-1 ring-gold-500/40">
          {item.highlight}
        </div>

        <div className="mt-3 flex justify-center">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            aria-label={expanded ? `View less for ${item.name}` : `View more for ${item.name}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs font-bold text-ink-900 transition hover:border-brand-600 hover:bg-brand-50 hover:text-brand-700"
          >
            <span>{expanded ? 'View Less' : 'View More'}</span>
            {expanded ? (
              <ChevronUp className="h-4 w-4 text-brand-600" />
            ) : (
              <ChevronDown className="h-4 w-4 text-brand-600" />
            )}
          </button>
        </div>
      </div>

      {/* Complete Verbatim Info */}
      {expanded && (
        <div className="space-y-3.5 border-t border-slate-100 bg-slate-50/40 px-6 py-5 text-sm leading-relaxed text-ink-700 sm:text-base">
          {item.roleLabel && (
            <div className="rounded-xl bg-gold-50/90 px-3.5 py-2 text-xs text-ink-900 sm:text-sm">
              <span className="font-extrabold text-gold-700">Role: </span>
              <span className="font-semibold">{item.roleLabel}</span>
            </div>
          )}

          {item.blocks.map((block, index) => {
            if (block.type === 'paragraph') {
              return (
                <p
                  key={index}
                  className={block.italic ? 'italic font-medium text-ink-800' : 'text-ink-600'}
                >
                  {block.text}
                </p>
              );
            }

            if (block.type === 'subheading') {
              return (
                <h4
                  key={index}
                  className="pt-2 text-base font-extrabold text-brand-700 sm:text-lg"
                >
                  {block.text}
                </h4>
              );
            }

            if (block.type === 'highlight') {
              return (
                <div
                  key={index}
                  className="rounded-2xl border border-gold-500/40 bg-gold-50/80 px-4 py-3 text-sm font-bold text-ink-900"
                >
                  {block.text}
                </div>
              );
            }

            if (block.type === 'point') {
              return (
                <div
                  key={index}
                  className="space-y-2 rounded-2xl border border-slate-200/80 bg-white/80 p-4"
                >
                  <p className="font-extrabold text-ink-900">{block.title}</p>
                  {block.paragraphs.map((pText, pIdx) => (
                    <p key={pIdx} className="text-ink-600">
                      {pText}
                    </p>
                  ))}
                </div>
              );
            }

            return (
              <ul key={index} className="space-y-2 pl-1">
                {block.items.map((bullet, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-2.5 text-ink-600">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
                    <span>
                      {bullet.boldPrefix && (
                        <strong className="font-extrabold text-ink-900">
                          {bullet.boldPrefix}{' '}
                        </strong>
                      )}
                      {bullet.text}
                    </span>
                  </li>
                ))}
              </ul>
            );
          })}
        </div>
      )}
    </article>
  );
}

export default function AboutPage() {
  return (
    <div className="overflow-x-hidden pb-16">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-ink-900 via-brand-700 to-brand-600 text-white">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <span className="inline-flex items-center rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-gold-100 ring-1 ring-white/20">
            Vocal for Local • Kopargaon Taluka Marketplace
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">MITTI MART</h1>
          <p className="mt-2 text-xl font-bold text-gold-100 sm:text-2xl">
            मिट्टी से बाजार तक हुनर की पहचान
          </p>
          <p className="mt-3 inline-flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20 sm:text-sm">
            <Building2 className="h-4 w-4 shrink-0 text-gold-500" />
            <span>
              An Initiative of K. J. Somaiya College of Arts, Commerce and Science, Kopargaon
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
        {/* ABOUT US — Full Verbatim Content */}
        <section className="space-y-4 rounded-3xl border border-slate-200 bg-surface p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <MittiMartLogo size="md" showText />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-700">
            <HeartHandshake className="h-3.5 w-3.5" />
            ABOUT US
          </span>
          <h2 className="text-xl font-extrabold text-ink-900 sm:text-2xl">
            An Initiative of K. J. Somaiya College of Arts, Commerce and Science, Kopargaon
          </h2>

          <div className="space-y-3.5 text-sm leading-relaxed text-ink-600 sm:text-base">
            <p>
              Mitti Mart is a digital marketplace envisioned to connect the traditional skills,
              creativity, craftsmanship and entrepreneurial spirit of local vendors, artisans,
              farmers, self-help groups and small business owners of Kopargaon Taluka with the wider
              world of digital commerce.
            </p>
            <p>
              Every village has stories of hard work. Every household has skills passed down through
              generations. Every local entrepreneur carries a dream of growth, recognition and a
              better future. Yet, despite their talent and dedication, many remain confined to
              traditional marketplaces because they lack access to wider audiences and digital
              opportunities.
            </p>
            <p className="font-semibold text-ink-900">Mitti Mart seeks to bridge this gap.</p>
            <p>
              Inspired by the philosophy of <em>Vocal for Local</em>, Mitti Mart aims to provide
              local creators and entrepreneurs with an online platform to showcase their products,
              share their stories, reach potential customers and explore new business opportunities.
            </p>
            <p>
              It is an initiative that brings together education, technology, innovation,
              entrepreneurship and social responsibility to create meaningful opportunities for the
              local community.
            </p>
            <p>
              What makes Mitti Mart special is that it is not merely an online selling platform. It
              is an effort to recognise the people behind the products, celebrate their skills,
              preserve traditional craftsmanship and help local businesses embrace the possibilities
              of the digital era.
            </p>
            <p>
              It also reflects the responsibility of educational institutions to extend their
              contribution beyond classrooms and become active partners in the development of the
              communities they serve.
            </p>
            <p>
              Through this initiative, students get an opportunity to transform academic knowledge
              into practical experience, while local entrepreneurs get a chance to explore new
              avenues of growth.
            </p>
          </div>

          <div className="rounded-2xl border border-gold-500/40 bg-gold-50/80 px-4 py-3 text-sm font-semibold text-ink-900">
            <span className="font-extrabold text-gold-700">Our Belief: </span>
            Every product has a story, every artisan has a skill, every entrepreneur has a dream, and
            every local business deserves recognition and an opportunity to grow.
          </div>
        </section>

        {/* OUR VISION & OUR MISSION */}
        <section className="space-y-5">
          <div className="rounded-3xl border border-brand-200 bg-brand-50/60 p-6 shadow-sm sm:p-7">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-600 text-white">
              <Eye className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-ink-900">OUR VISION</h2>
            <p className="mt-2 text-sm font-semibold leading-relaxed text-ink-900 sm:text-base">
              Transforming local talent into digital opportunities, traditional skills into
              entrepreneurial possibilities and local entrepreneurship into sustainable livelihoods.
            </p>
          </div>

          <div className="rounded-3xl border border-gold-500/40 bg-gold-50/80 p-6 shadow-sm sm:p-7">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-500 text-ink-900">
              <Target className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-ink-900">OUR MISSION</h2>
            <p className="mt-2 text-sm font-semibold leading-relaxed text-ink-900 sm:text-base">
              To create an inclusive digital platform that connects local producers with wider
              markets, encourages student-led innovation and contributes to the economic and social
              empowerment of the community.
            </p>
          </div>
        </section>

        {/* Vertical Sequence */}
        <section className="space-y-6">
          {VERTICAL_PROFILES.map((person) => (
            <ExpandableVerticalCard key={person.id} item={person} />
          ))}
        </section>

        {/* OUR TEAM Section */}
        <section className="space-y-5">
          <div className="space-y-3 rounded-3xl border border-slate-200 bg-surface p-6 shadow-sm sm:p-8">
            <h2 className="text-lg font-extrabold tracking-wide text-brand-700 sm:text-xl">
              THE TEAM BEHIND MITTI MART
            </h2>
            <p className="text-base font-extrabold text-ink-900">
              One Vision. Different Expertise. One Collective Mission.
            </p>
            <div className="space-y-3 text-sm leading-relaxed text-ink-600 sm:text-base">
              <p>
                Mitti Mart is the outcome of collaborative thinking, interdisciplinary expertise and
                the collective efforts of faculty members and students of K. J. Somaiya College,
                Kopargaon.
              </p>
              <p>
                Every successful initiative requires a combination of ideas, expertise, commitment
                and coordinated efforts.
              </p>
              <p>
                Mitti Mart brings together the strengths of commerce, management, soft skills,
                communication, computer science and technology to create a practical solution for
                the local community.
              </p>
              <p>
                The team believes that meaningful innovation is possible when different areas of
                knowledge come together with a shared purpose.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {TEAM_VERTICAL_PROFILES.map((member) => (
              <ExpandableVerticalCard key={member.id} item={member} />
            ))}
          </div>

          <div className="space-y-3 rounded-3xl border border-slate-200 bg-surface p-6 shadow-sm sm:p-8">
            <h3 className="text-base font-extrabold text-brand-700 sm:text-lg">
              Together, We Make It Happen!
            </h3>
            <div className="space-y-3 text-sm leading-relaxed text-ink-600 sm:text-base">
              <p>Our strength lies in the collaboration of diverse skills and a shared commitment.</p>
              <p>
                Business planning provides direction. Communication builds relationships. Technical
                expertise creates digital accessibility. Student participation brings energy,
                creativity and innovation.
              </p>
              <p>
                Each contribution becomes an important part of a larger purpose – building a
                platform that connects local talent with emerging opportunities.
              </p>
              <p>
                Mitti Mart is a reminder that impactful initiatives are rarely the achievement of one
                individual. They are created through shared thinking, mutual trust, institutional
                support and the dedication of people who believe in a common vision.
              </p>
            </div>
            <div className="rounded-2xl border border-gold-500/40 bg-gold-50/80 px-4 py-3 text-sm font-bold text-ink-900">
              Behind every successful initiative is a team that believes in the idea, works towards
              the vision and creates an impact together.
            </div>
          </div>
        </section>

        {/* OUR PROMISE */}
        <section className="space-y-4 rounded-3xl border border-slate-200 bg-surface p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-extrabold tracking-wide text-brand-700 sm:text-xl">
            OUR PROMISE
          </h2>

          <p className="rounded-xl bg-gold-50/80 px-3.5 py-2 text-sm font-extrabold text-ink-900 ring-1 ring-gold-500/30">
            Local Skills. Digital Opportunities. Collective Growth.
          </p>

          <p className="text-sm leading-relaxed text-ink-600 sm:text-base">
            Mitti Mart stands for more than digital accessibility. It stands for recognition,
            inclusion, opportunity and the belief that every individual deserves a chance to grow.
          </p>

          <p className="text-sm font-bold text-ink-900 sm:text-base">We are committed to:</p>

          <div className="grid gap-3.5 sm:grid-cols-2">
            {PROMISE_ITEMS.map((promise, idx) => (
              <div
                key={promise.title}
                className={`rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 ${
                  idx === PROMISE_ITEMS.length - 1 ? 'sm:col-span-2' : ''
                }`}
              >
                <p className="text-sm font-extrabold text-ink-900">{promise.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-600">{promise.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Closing Brand Banner — Full Verbatim Closing */}
        <section className="space-y-4 rounded-3xl bg-gradient-to-r from-ink-900 via-brand-700 to-brand-600 px-6 py-8 text-center text-white shadow-md sm:px-10 sm:py-10">
          <p className="text-2xl font-extrabold tracking-tight sm:text-3xl">MITTI MART</p>
          <p className="text-base font-bold italic text-gold-100 sm:text-lg">
            Mitti Se Bazaar Tak, Hunar Ki Pehchaan!
          </p>
          <p className="text-sm font-semibold tracking-wide text-brand-100 sm:text-base">
            Rooted in Our Soil. Inspired by Our People. Connected to the World.
          </p>

          <div className="mx-auto max-w-3xl space-y-2.5 pt-2 text-left text-sm leading-relaxed text-brand-50 sm:text-center sm:text-base">
            <p>A legacy that began with the dream of educating rural communities.</p>
            <p>A vision that believes in empowering people and strengthening institutions.</p>
            <p>A leadership journey that connects aspirations with opportunities.</p>
            <p>An idea that transforms local talent into digital possibilities.</p>
            <p>A team that brings knowledge, technology and commitment together.</p>
            <p>And a community whose skills, creativity and hard work deserve to be celebrated.</p>
            <p className="pt-2">
              Mitti Mart is an effort to ensure that the people who create value with their hands
              receive recognition through technology, that students who acquire knowledge get
              opportunities to apply it and that institutions become active partners in community
              development.
            </p>
            <p>
              Because the real measure of progress is not simply how far an individual or an
              institution advances, but how many others are empowered to move forward along the
              journey.
            </p>
          </div>

          <div className="mx-auto max-w-3xl rounded-2xl bg-white/10 px-5 py-4 text-sm font-bold leading-relaxed text-gold-100 ring-1 ring-white/20 sm:text-base">
            When education reaches the community, knowledge creates opportunities. When technology
            reaches local entrepreneurs, talent finds a wider market. And when people grow together,
            development becomes meaningful.
          </div>

          <p className="mx-auto max-w-3xl pt-2 text-base font-extrabold text-white sm:text-lg">
            MITTI MART – Where Every Skill Finds Recognition, Every Entrepreneur Finds an
            Opportunity, and Every Local Dream Gets a Digital Direction!
          </p>
          <p className="text-base font-bold text-gold-100 sm:text-lg">
            मिट्टी से बाजार तक हुनर की पहचान
          </p>
        </section>
      </div>
    </div>
  );
}