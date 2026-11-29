import { sampleCourses } from '../courses/sampleCatalog';

export const siteSettingsFallback = {
  orgName: 'Charicha Institute',
  footerDescription:
    'Online AI and computer courses, from the basics to AI agents. Teaching since 2020.',
  contact: {
    phone: '+977 981-7388966',
    email: 'charichainstitute@gmail.com',
  },
  partners: [
    { label: 'Charicha Productions', href: '#' },
    { label: 'Charicha Gaming', href: 'https://chcgaming.azurewebsites.net' },
  ],
  footerLinks: [
    { label: 'Home', href: '/' },
    { label: 'Courses', href: '/courses' },
    { label: 'Services', href: '/services' },
    { label: 'Contact', href: '/contact' },
  ],
  playStoreLink:
    'https://play.google.com/store/apps/dev?id=8427452924742673238',
  copyright: 'Charicha Institute © All Rights Reserved',
};

export const homePageFallback = {
  hero: {
    title: 'AI for everyday life, taught right',
    subtitle:
      'Write, create, build and automate in minutes what used to take hours, with ChatGPT, Claude and the tools around them.',
    ctaLabel: 'Browse courses',
    ctaLink: '/courses',
  },
  featureVideoUrl: 'https://www.youtube.com/watch?v=lvWUO2YTe-M',
  stats: [
    { value: '7+', label: 'Years teaching' },
    { value: '1,500+', label: 'Students trained' },
    { value: '100%', label: 'Free to learn' },
    { value: '24/7', label: 'Online and self-paced' },
  ],
  featuredCourses: sampleCourses.slice(0, 3),
  stories: [
    {
      title: 'How it all started',
      body: 'The story of how a garage project became Charicha Institute.',
      videoUrl: 'https://www.youtube.com/watch?v=ymth0TSHuvU&t=1s',
    },
    {
      title: 'Moments at Charicha Institute',
      body: 'Celebrating festivals and spending evenings together. Thanks to Madan Gurung for a great evening.',
      videoUrl: 'https://www.youtube.com/watch?v=32mWaj4o6Z4',
    },
  ],
  appPromo: {
    title: 'Our Android apps',
    subtitle: 'Find the Charicha Institute apps on Google Play.',
    ctaLabel: 'Get it on Google Play',
    badgeLink:
      'https://play.google.com/store/apps/dev?id=8427452924742673238&hl=en&gl=US&pcampaignid=pcampaignidMKT-Other-global-all-co-prtnr-py-PartBadge-Mar2515-1',
  },
  faqs: [
    {
      question: 'Are the courses online?',
      answer: 'Yes. Lessons are videos you can watch any time, so there are no classes to attend.',
    },
    {
      question: 'What will I learn about AI?',
      answer:
        'How to use ChatGPT, Claude and other assistants for writing and research, how to make images, videos and voiceovers for your content, how to build software with Cursor, Codex and Claude Code, and how to set up agents like OpenClaw and Hermes that do tasks for you.',
    },
    {
      question: 'Do I need any experience to start?',
      answer: 'No. Beginner courses start from scratch, and every course shows its level.',
    },
    {
      question: 'How do I enroll?',
      answer: 'Sign in with Google, open a course and choose Enroll.',
    },
    {
      question: 'Can I learn on my phone?',
      answer: 'Yes. The site works in any modern browser on a phone, tablet or computer.',
    },
    {
      question: 'What if I have a question?',
      answer: "Send us a message from the contact page, or call or email us, and we'll get back to you.",
    },
  ],
};

export const navigationFallback = {
  headerLinks: [
    { label: 'Home', href: '/' },
    { label: 'Courses', href: '/courses' },
    { label: 'Services', href: '/services' },
    { label: 'Contact', href: '/contact' },
  ],
};

export const contactPageFallback = {
  title: 'Contact us',
  description: 'Questions about a course? Send us a message, or call or email us.',
  contact: siteSettingsFallback.contact,
};

export const servicesFallback = [
  {
    title: 'Computer courses',
    description: 'Video courses from computer basics to AI tools and programming, with a certificate when you finish.'
  },
  {
    title: 'Exam preparation',
    description: 'Preparation for computer operator and Lok Sewa exams.'
  },
  {
    title: 'Computer repair and maintenance',
    description: 'Hardware and software repairs, upgrades and servicing for computers, laptops and printers.'
  },
  {
    title: 'Network and security setup',
    description: 'Office and school networks, set up and protected against viruses and data loss.'
  },
  {
    title: 'Web design and development',
    description: 'Websites designed, built and published for businesses, schools and organizations.'
  },
  {
    title: 'Data recovery and backup',
    description: "Files recovered from failing drives, and backups set up so you don't lose them again."
  }
];
