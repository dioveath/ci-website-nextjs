import { sampleCourses } from '../courses/sampleCatalog';

// Static fallbacks for the singleton documents. These mirror the original
// hardcoded copy so the site renders identically when Sanity is unconfigured,
// empty, or unreachable.

export const siteSettingsFallback = {
  orgName: 'Charicha Institute',
  footerDescription:
    'Charicha Institute helps interested students to learn and use their computer skills from basic courses to advanced courses like programming in real world. Come join us and grow.',
  contact: {
    phone: '+977 981-7388966',
    email: 'charichainstitute@gmail.com',
    address: 'Belbari - 11, Morang',
  },
  partners: [
    { label: 'Charicha Productions', href: '#' },
    { label: 'Charicha Gaming', href: 'https://chcgaming.azurewebsites.net' },
  ],
  footerLinks: [
    { label: 'Home', href: '/' },
    { label: 'Courses', href: '/courses' },
    { label: 'Services', href: '/services' },
    { label: 'Blog', href: '/blog' },
  ],
  playStoreLink:
    'https://play.google.com/store/apps/dev?id=8427452924742673238',
  copyright: 'Charicha Institute © All Rights Reserved',
};

export const homePageFallback = {
  // The courses are digital and self-paced, so the default copy says so. It
  // used to describe classrooms and facilities, which the site no longer sells.
  hero: {
    title: 'Real tech skills, at your own pace',
    subtitle:
      'Self-paced online courses from Charicha Institute, from your first steps with a computer to programming and web development. Start today and learn whenever it suits you.',
    ctaLabel: 'Get started',
    ctaLink: '/login',
  },
  featureVideoUrl: 'https://www.youtube.com/watch?v=lvWUO2YTe-M',
  // Shown in the hero's trust band. Edited in the Studio under Home Page.
  stats: [
    { value: '10+', label: 'Years teaching' },
    { value: '1,500+', label: 'Students trained' },
    { value: '20+', label: 'Courses offered' },
    { value: '100%', label: 'Online and self-paced' },
  ],
  // The first three of the static course list, so the home page still shows a
  // courses section before an editor has picked any -- the same way every
  // other CMS-backed section falls back rather than disappearing.
  featuredCourses: sampleCourses.slice(0, 3),
  stories: [
    {
      title: 'How it all started?',
      body: 'Initially, Charicha Institute was established in a garage with bunch of friends taking over computer parts. Charicha Institute has now paved its path through hardships & efforts to a great Company. Now, Charicha Institute is turning over thousands in a year. This is our success story.',
      videoUrl: 'https://www.youtube.com/watch?v=ymth0TSHuvU&t=1s',
    },
    {
      title: 'Moments in Charicha Institute',
      body: "You many also get great experiences, including celebrating festivals and spending enjoyable evenings together. Our company's success is a result of the hard work, dedication, and perseverance of everyone involved. We continue to work towards continued success and growth in the future. We thank Madan Gurung for this great evening.",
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
  // Edited in the Studio under Home Page. Answers stay short and factual:
  // nothing here should promise a feature the site does not have yet.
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

// Header links for the global <Navbar>. Must match the previously hardcoded
// menu so the server / first client render is identical (no hydration mismatch)
// before CMS data swaps in after mount.
export const navigationFallback = {
  headerLinks: [
    { label: 'Home', href: '/' },
    { label: 'Courses', href: '/courses' },
    { label: 'Services', href: '/services' },
    { label: 'Blog', href: '/blog' },
    { label: 'Contact', href: '/contact' },
  ],
};

export const contactPageFallback = {
  title: 'Contact Us',
  description:
    "Thank you for visiting our website. If you have any questions about our courses, please don't hesitate to reach out to us.",
  contact: {
    phone: '+977 9817-388966',
    email: 'charichainstitute@gmail.com',
    address: 'Belbari - 11, Laxmimarga',
  },
  mapEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d14263.539457521121!2d87.4492403!3d26.6521686!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0xec11a5cb93e0fac1!2sCharicha%20Institute!5e0!3m2!1sen!2suk!4v1672662347634!5m2!1sen!2suk',
};


// Services, used when Sanity has none.
export const servicesFallback = [
  {
    title: 'Computer training courses',
    description: 'These may include beginner, intermediate, and advanced courses in various computer software and operating systems.'
  },
  {
    title: 'Certification exam preparation',
    description: 'Many computer institutes offer training and resources to help students prepare for industry-recognized certification exams.'
  },
  {
    title: 'Computer repair and maintenance services',
    description: 'These services can include hardware and software troubleshooting, as well as repairs and maintenance for computers and other electronic devices.'
  },
  {
    title: 'Network and security consulting',
    description: 'Computer institutes may offer services to help businesses and organizations set up and secure their networks and protect against cyber threats.'
  },
  {
    title: 'Web design and development services',
    description: 'These services may include the design and development of websites, as well as search engine optimization and digital marketing.'
  },
  {
    title: 'Data recovery and backup services',
    description: 'Computer institutes may offer services to help individuals and organizations recover lost or damaged data, as well as implement backup solutions to protect against data loss.'
  }
];
