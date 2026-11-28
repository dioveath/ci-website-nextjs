import { sampleCourses } from '../courses/sampleCatalog';

export const siteSettingsFallback = {
  orgName: 'Charicha Institute',
  footerDescription:
    'Computer courses from Belbari, Morang since 2015. Learn at your own pace, from your very first click to building your own apps.',
  contact: {
    phone: '+977 981-7388966',
    email: 'charichainstitute@gmail.com',
    address: 'Laxmimarga, Belbari-11, Morang',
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
    title: 'From your first click to your first app',
    subtitle:
      'Free, self-paced computer courses from Charicha Institute. Start with the very basics and climb all the way to programming, on any device, whenever it suits you.',
    ctaLabel: 'Browse free courses',
    ctaLink: '/courses',
  },
  featureVideoUrl: 'https://www.youtube.com/watch?v=lvWUO2YTe-M',
  stats: [
    { value: '10+', label: 'Years teaching in Belbari' },
    { value: '1,500+', label: 'Students trained' },
    { value: '100%', label: 'Free to learn' },
    { value: '24/7', label: 'Online and self-paced' },
  ],
  featuredCourses: sampleCourses.slice(0, 3),
  stories: [
    {
      title: 'How it all started',
      body: 'Charicha Institute began in a garage, with a group of friends and a pile of computer parts. Years of hard work later, this is the story of how it grew.',
      videoUrl: 'https://www.youtube.com/watch?v=ymth0TSHuvU&t=1s',
    },
    {
      title: 'Moments at Charicha Institute',
      body: 'Learning here is more than lessons. We celebrate festivals and spend evenings together as one team. Thank you to Madan Gurung for a wonderful evening.',
      videoUrl: 'https://www.youtube.com/watch?v=32mWaj4o6Z4',
    },
  ],
  appPromo: {
    title: 'Take your lessons with you',
    subtitle:
      'Get the Charicha Institute app on Google Play and keep learning from your phone.',
    ctaLabel: 'Get it on Google Play',
    badgeLink:
      'https://play.google.com/store/apps/dev?id=8427452924742673238&hl=en&gl=US&pcampaignid=pcampaignidMKT-Other-global-all-co-prtnr-py-PartBadge-Mar2515-1',
  },
  faqs: [
    {
      question: 'Are the courses online or in person?',
      answer:
        'Online. Every course is digital and self-paced, so there are no class times to attend and you can study from anywhere.',
    },
    {
      question: 'Do I need any experience to start?',
      answer:
        'No. The beginner courses start from the very basics, and every course shows its level so you can pick the one that fits where you are now.',
    },
    {
      question: 'How do I enrol?',
      answer:
        'Sign in with your Google account, open the course you want and enrol from its page.',
    },
    {
      question: 'Can I learn on my phone?',
      answer:
        'Yes. The site works in any modern browser on a phone, tablet or computer.',
    },
    {
      question: 'What if I get stuck or have a question?',
      answer:
        'Send us a message from the contact page, or call or email us. A real person from our team will get back to you.',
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
  description: 'Send a message, call or visit us in Belbari. A real person from our team will get back to you.',
  contact: siteSettingsFallback.contact,
  mapEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d14263.539457521121!2d87.4492403!3d26.6521686!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0xec11a5cb93e0fac1!2sCharicha%20Institute!5e0!3m2!1sen!2suk!4v1672662347634!5m2!1sen!2suk',
};

export const servicesFallback = [
  {
    title: 'Computer training courses',
    description: 'Self-paced courses from your very first click to programming, with a certificate when you finish.'
  },
  {
    title: 'Exam preparation',
    description: 'Structured preparation for computer operator and Lok Sewa examinations, with plenty of practice questions.'
  },
  {
    title: 'Computer repair and maintenance',
    description: 'Hardware and software repairs, upgrades and regular servicing for computers, laptops and printers.'
  },
  {
    title: 'Network and security setup',
    description: 'Office and school networks set up properly and kept safe from viruses, intruders and data loss.'
  },
  {
    title: 'Web design and development',
    description: 'Websites designed, built and published for local businesses, schools and organisations.'
  },
  {
    title: 'Data recovery and backup',
    description: 'Lost files recovered from failing drives, and backups set up so it does not happen again.'
  }
];
