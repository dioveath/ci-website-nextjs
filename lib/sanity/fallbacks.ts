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
    { label: 'Charicha Gaming', href: 'https://charichagaming.com.np' },
  ],
  footerLinks: [
    { label: 'Home', href: '/' },
    { label: 'Courses', href: '/courses' },
    { label: 'For business', href: '/business' },
    { label: 'Blog', href: '/blog' },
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
      'Do more in less time. Write, create, build and automate with the AI tools people use at work.',
    ctaLabel: 'Browse courses',
    ctaLink: '/courses',
    image: '/images/home-hero.webp',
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
    { label: 'For business', href: '/business' },
    { label: 'Blog', href: '/blog' },
  ],
};

export const contactPageFallback = {
  title: 'Contact us',
  description: 'Questions about a course? Send us a message, or call or email us.',
  image: '/images/contact.webp',
  contact: siteSettingsFallback.contact,
};

const GOLDMAN_SACHS = {
  source: 'Goldman Sachs survey of 2,400+ US small business owners, October 2026',
  sourceUrl:
    'https://www.goldmansachs.com/pressroom/press-releases/2026/goldman-sachs-commits-500-million-to-launch-small-business-ai-institute'
};

const TWILIO = {
  source: 'Twilio survey of 3,900 consumers worldwide, 2024',
  sourceUrl: 'https://www.twilio.com/en-us/lp/consumer-preferences-report/introduction/insight-4'
};

export const businessPageFallback = {
  hero: {
    title: '86% of small businesses already use AI. Only 15% have built it into how they run.',
    subtitle:
      'In Nepal, fewer than 15% of working-age people use AI at all. The businesses that set it up properly now are the ones everyone else will be catching up to.',
    ctaLabel: 'Book a call',
    ctaLink: '#book',
    image: '/images/business-hero.webp'
  },
  promise: 'We build it. Then we teach your team to run it without us.',
  capacity: 'We take on 3 new businesses a month.',
  figures: [
    { value: '86%', label: 'of US small business owners surveyed use AI', ...GOLDMAN_SACHS },
    { value: '15%', label: 'have it fully built into how they run', ...GOLDMAN_SACHS },
    {
      value: '14.6%',
      label: 'of working-age Nepalis use generative AI',
      source: 'Microsoft AI Economy Institute, June 2026',
      sourceUrl: 'https://www.microsoft.com/en-us/research/wp-content/uploads/2026/09/Microsoft-AI-Diffusion-Report-2026-Q2.pdf'
    }
  ],
  offer: {
    title: 'Content first',
    description: "Your competitors' posts are already being drafted by AI. We set up the same for you, in your own voice, and start there.",
    stats: [
      {
        value: '80%',
        label: 'of marketers already use AI to create content.',
        source: 'HubSpot State of Marketing, 2026, 1,500+ marketers',
        sourceUrl: 'https://www.hubspot.com/stateofmarketing'
      },
      {
        value: '81%',
        label: 'of marketers in India have already adopted AI.',
        source: 'Salesforce State of Marketing, India, 2026',
        sourceUrl:
          'https://www.salesforce.com/in/news/press-releases/2026/07/07/india-marketers-ai-adoption-unified-data-customer-engagement/'
      }
    ]
  },
  focus: [
    {
      title: 'Content automation',
      body: "Posts, captions, newsletters and product descriptions drafted every week in your brand's voice. Nothing goes out until your team approves it.",
      image: '/images/content-automation.webp',
      points: ['Your products, topics and tone', 'Drafts in Nepali and English', 'Your team approves', 'Scheduled to every platform']
    },
    {
      title: 'Content repurposing',
      body: 'One video becomes a week of content: short clips, posts, a blog article and a newsletter, each cut for its platform.',
      image: '/images/content-repurposing.webp',
      points: ['One long video', 'Captioned clips for Reels, TikTok and Shorts', 'Posts and a blog article', 'A newsletter for your list']
    }
  ],
  services: [
    { title: 'Customer support agents', body: 'Answer common questions from your own documents and pass harder cases to your team.' },
    { title: 'Chatbots', body: 'On your website, WhatsApp and Messenger, in Nepali and English, replying at any hour.' },
    { title: 'Workflow automation', body: 'Moves data between your apps, sheets and inbox, so nobody copies and pastes.' },
    { title: 'In-house agents', body: "Custom agents for your team's own work: reports, research and data entry." }
  ],
  reply: {
    title: 'What a slow reply costs you',
    description: 'Customers expect answers fast, and most businesses are too slow. AI answers in seconds, at any hour, in Nepali or English.',
    stats: [
      {
        value: '7×',
        label: 'Firms that replied to a lead within the hour were nearly seven times as likely to reach a decision maker as firms that waited longer.',
        source: 'Harvard Business Review, 2011',
        sourceUrl: 'https://hbr.org/2011/03/the-short-life-of-online-sales-leads'
      },
      { value: '51%', label: 'of consumers expect a brand to reply within an hour.', ...TWILIO },
      { value: '41%', label: 'say brands often or always reply as fast as they expect.', ...TWILIO }
    ]
  },
  reach: {
    title: 'Your customers are already online',
    description: "They're messaging someone. Make sure you answer first.",
    stats: [
      {
        value: '15.0 million',
        label: 'active social media user identities in Nepal, October 2026',
        source: 'DataReportal, Digital 2027: Nepal',
        sourceUrl: 'https://datareportal.com/reports/digital-2027-nepal'
      }
    ]
  },
  steps: [
    {
      title: 'Find the hours',
      body: "On a call, we look at where your team's time goes and pick the work AI should take first."
    },
    {
      title: 'Build it',
      body: 'We set up the assistants and automations, and test them on your real work before anything goes live.'
    },
    {
      title: 'Teach your team',
      body: "Your team learns to run and change it themselves. Teaching is what we've done since 2020."
    }
  ],
  faqs: [
    {
      question: 'What does it cost?',
      answer: 'It depends on what we build. After the call we send a written quote, before any work starts.'
    },
    {
      question: 'What work can AI take over?',
      answer:
        'Content first: drafting posts, captions and newsletters, and turning one video into clips and posts for every platform. Then work that repeats: answering common customer questions, moving data between apps and drafting reports.'
    },
    {
      question: 'Do we need technical staff?',
      answer: 'No. We set everything up, then teach the people who will use it day to day.'
    },
    {
      question: 'Can it reply in Nepali?',
      answer: 'Yes. Assistants can reply in Nepali, English or both, and hand a conversation to your team when it needs a person.'
    }
  ],
  booking: {
    title: 'Book a call',
    description: "Fifteen minutes on where your team's time goes.",
    link: 'https://cal.com/charicha-institute-zecpx3/15min'
  }
};
