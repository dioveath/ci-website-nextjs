import type { RawCourse, RawLesson } from './catalog';

const INSTRUCTOR: RawCourse['instructor'] = {
  name: 'Charicha Institute Faculty',
  role: 'Instructors, Belbari',
  photo: '/profile.jpg',
  bio: 'Our instructors have taught computer skills in Belbari for more than ten years, from first-time learners to working professionals preparing for exams and new careers.',
};

const CATEGORIES = {
  foundations: {
    id: 'foundations',
    title: 'Start here',
    description: 'New to computers? Begin with the essentials and build confidence step by step.',
    order: 1,
  },
  office: {
    id: 'office',
    title: 'Office and accounting',
    description: 'The everyday tools of an office job: documents, spreadsheets, presentations and accounts.',
    order: 2,
  },
  exams: {
    id: 'exams',
    title: 'Exam preparation',
    description: 'Structured preparation for computer operator and Lok Sewa examinations.',
    order: 3,
  },
  programming: {
    id: 'programming',
    title: 'Programming',
    description: 'Learn to write software, from your first program to websites and mobile apps.',
    order: 4,
  },
} satisfies Record<string, NonNullable<RawCourse['category']>>;

const FAQS: RawCourse['faqs'] = [
  {
    question: 'How long do I have access?',
    answer: 'For life. Once you enroll, the course stays in your dashboard and you can return to any lesson whenever you like.',
  },
  {
    question: 'Do I get a certificate?',
    answer: 'Yes. Finish every lesson and a certificate is issued automatically, with a public link anyone can use to verify it.',
  },
  {
    question: 'How do I pay?',
    answer: 'With eSewa or Khalti. Access opens as soon as the payment is confirmed, usually within seconds.',
  },
  {
    question: 'Can I study on my phone?',
    answer: 'Yes. Lessons play in any modern browser on a phone, tablet or computer, and your progress follows you between them.',
  },
];

function slugify(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/[\s-]+/g, '-');
}

function sampleCourse(input: {
  id: string;
  title: string;
  level: string;
  priceNpr: number;
  category: keyof typeof CATEGORIES;
  coverImg?: string;
  tagline: string;
  description: string;
  outcomes: string[];
  audience: string[];
  prerequisiteIds?: string[];
  lessons: string[];
}): RawCourse {
  const lessons: RawLesson[] = input.lessons.map((title, index) => {
    const type = index === input.lessons.length - 1 ? 'article' : 'video';
    return {
      id: slugify(title),
      title,
      type,
      durationSec: (6 + ((index * 7) % 12)) * 60,
      isPreview: index === 0,
      video: type === 'video' ? { provider: 'placeholder' } : null,
    };
  });

  return {
    id: input.id,
    slug: slugify(input.title),
    title: input.title,
    level: input.level,
    coverImg: input.coverImg ?? '/george.jpg',
    tagline: input.tagline,
    description: input.description,
    outcomes: input.outcomes,
    audience: input.audience,
    category: CATEGORIES[input.category],
    instructor: INSTRUCTOR,
    faqs: FAQS,
    price: input.priceNpr > 0 ? { amount: input.priceNpr * 100, currency: 'NPR' } : null,
    listed: true,
    prerequisiteIds: input.prerequisiteIds ?? [],
    sections: [
      { key: 's1', title: 'Getting started', lessons: lessons.slice(0, 3) },
      { key: 's2', title: 'Core lessons', lessons: lessons.slice(3) },
    ],
  };
}

export const sampleCourses: RawCourse[] = [
  sampleCourse({
    id: '1',
    title: 'Computer Basics',
    level: 'Beginner',
    priceNpr: 0,
    category: 'foundations',
    tagline: 'Go from never having used a computer to using one with confidence.',
    description:
      'A gentle first course for complete beginners. You will learn what the parts of a computer do, how to use the keyboard and mouse, how to keep your files in order and how to get online safely.',
    outcomes: [
      'Switch on, sign in and find your way around Windows',
      'Type, save and print a simple document',
      'Organise files and folders so you can find them again',
      'Browse the web and use email safely',
    ],
    audience: [
      'Anyone using a computer for the first time',
      'Parents and students who want a solid foundation',
      'People returning to computers after a long break',
    ],
    lessons: [
      'Meet your computer',
      'Keyboard and mouse',
      'The Windows desktop',
      'Files and folders',
      'Typing practice',
      'Using the internet',
      'Staying safe online',
    ],
  }),
  sampleCourse({
    id: '2',
    title: 'Advanced Basics',
    level: 'Beginner',
    priceNpr: 1500,
    category: 'foundations',
    coverImg: '/computer_course_cover_2.jpg',
    tagline: 'Turn the basics into everyday skills you can rely on.',
    description:
      'The follow-on to Computer Basics. You will install and manage software, look after your computer, back up what matters and solve the common problems that stop people getting work done.',
    outcomes: [
      'Install, update and remove software safely',
      'Keep a computer fast, tidy and backed up',
      'Connect printers, phones and other devices',
      'Fix the most common everyday problems yourself',
    ],
    audience: ['Learners who have finished Computer Basics', 'Anyone who uses a computer but wants to feel in control of it'],
    prerequisiteIds: ['1'],
    lessons: [
      'Beyond the basics',
      'Installing software',
      'Settings and accounts',
      'Printers and devices',
      'Backups',
      'Keeping your computer healthy',
      'Useful shortcuts',
      'Solving common problems',
      'Maintenance checklist',
    ],
  }),
  sampleCourse({
    id: '3',
    title: 'Office Basics',
    level: 'Beginner',
    priceNpr: 1500,
    category: 'office',
    tagline: 'Write documents, build spreadsheets and present your ideas.',
    description:
      'A practical introduction to the office tools every workplace expects: word processing, spreadsheets and presentations, taught through documents you will actually need.',
    outcomes: [
      'Format letters, reports and CVs in a word processor',
      'Build spreadsheets with formulas and charts',
      'Design clear presentation slides',
      'Share and print your work professionally',
    ],
    audience: ['Job seekers preparing for office work', 'Students who need to write reports and presentations'],
    prerequisiteIds: ['1'],
    lessons: [
      'The office suite',
      'Your first document',
      'Formatting text',
      'Tables and images',
      'Spreadsheet essentials',
      'Formulas and functions',
      'Charts',
      'Presentations',
      'Printing and sharing',
    ],
  }),
  sampleCourse({
    id: '4',
    title: 'Computer Operator',
    level: 'Intermediate',
    priceNpr: 2500,
    category: 'exams',
    coverImg: '/computer_course_cover_2.jpg',
    tagline: 'The complete syllabus for computer operator examinations.',
    description:
      'Covers the theory and the practical skills the computer operator examination tests, from computer fundamentals and operating systems to typing speed and office packages.',
    outcomes: [
      'Explain computer fundamentals, hardware and software',
      'Work confidently in Windows and office packages',
      'Reach examination typing speed in English and Nepali',
      'Practise with past-paper style questions',
    ],
    audience: ['Candidates preparing for computer operator posts', 'Office staff who want a recognised skill level'],
    prerequisiteIds: ['3'],
    lessons: [
      'The examination',
      'Computer fundamentals',
      'Operating systems',
      'Word processing in depth',
      'Spreadsheets in depth',
      'Databases',
      'Networks and the internet',
      'English and Nepali typing',
      'Practice papers',
    ],
  }),
  sampleCourse({
    id: '5',
    title: 'Lok Sewa Preparation',
    level: 'Intermediate',
    priceNpr: 3000,
    category: 'exams',
    tagline: 'Focused computer preparation for Lok Sewa examinations.',
    description:
      'A structured revision course for the computer portion of Lok Sewa examinations, with clear explanations of the theory and plenty of practice on the question types that come up.',
    outcomes: [
      'Cover the computer syllabus topic by topic',
      'Answer objective and subjective questions with confidence',
      'Manage your time under examination conditions',
      'Know where marks are most often lost',
    ],
    audience: ['Candidates sitting Lok Sewa examinations', 'Learners who have finished Computer Operator'],
    prerequisiteIds: ['4'],
    lessons: [
      'How the examination works',
      'Syllabus overview',
      'Computer theory',
      'Number systems',
      'Office packages',
      'Internet and email',
      'IT policy and cyber law',
      'Objective question practice',
      'Revision plan',
    ],
  }),
  sampleCourse({
    id: '6',
    title: 'Accounting Package',
    level: 'Intermediate',
    priceNpr: 3500,
    category: 'office',
    coverImg: '/computer_course_cover_2.jpg',
    tagline: 'Keep a business’s books on a computer.',
    description:
      'Learn computerised accounting from the first voucher to the final reports: setting up a company, recording transactions, managing stock and producing the statements an owner or auditor will ask for.',
    outcomes: [
      'Set up a company and its chart of accounts',
      'Record sales, purchases, receipts and payments',
      'Manage stock, VAT and payroll basics',
      'Produce a trial balance, profit and loss and balance sheet',
    ],
    audience: ['Aspiring accountants and bookkeepers', 'Small business owners who want to keep their own books'],
    prerequisiteIds: ['3'],
    lessons: [
      'Accounting on a computer',
      'Creating a company',
      'Ledgers and groups',
      'Vouchers',
      'Sales and purchases',
      'Inventory',
      'VAT',
      'Payroll basics',
      'Reports and year end',
    ],
  }),
  sampleCourse({
    id: '7',
    title: 'Introduction to Programming',
    level: 'Advanced',
    priceNpr: 4000,
    category: 'programming',
    tagline: 'Write your first programs and learn to think like a programmer.',
    description:
      'A first programming course that assumes no experience. You will learn the building blocks every language shares and use them to write small, working programs of your own.',
    outcomes: [
      'Understand variables, conditions, loops and functions',
      'Break a problem down into steps a computer can follow',
      'Read, write and debug small programs',
      'Know what to learn next for web or mobile development',
    ],
    audience: ['Students curious about software', 'Anyone considering a career in programming'],
    lessons: [
      'What programming is',
      'Your first program',
      'Variables and types',
      'Making decisions',
      'Loops',
      'Functions',
      'Lists and collections',
      'Debugging',
      'Where to go next',
    ],
  }),
  sampleCourse({
    id: '8',
    title: 'Web Development',
    level: 'Advanced',
    priceNpr: 5000,
    category: 'programming',
    coverImg: '/computer_course_cover_2.jpg',
    tagline: 'Build and publish real websites from scratch.',
    description:
      'Go from an empty file to a published website. You will write HTML, style it with CSS, add behaviour with JavaScript and put your work online for anyone to visit.',
    outcomes: [
      'Structure pages with semantic HTML',
      'Lay out responsive designs with CSS',
      'Add interactivity with JavaScript',
      'Publish a website to the internet',
    ],
    audience: ['Learners who have finished Introduction to Programming', 'Designers who want to build what they draw'],
    prerequisiteIds: ['7'],
    lessons: [
      'How the web works',
      'HTML essentials',
      'CSS essentials',
      'Layout with Flexbox and Grid',
      'Responsive design',
      'JavaScript basics',
      'Working with the page',
      'Forms',
      'Publishing your site',
    ],
  }),
  sampleCourse({
    id: '9',
    title: 'Flutter Mobile Development',
    level: 'Advanced',
    priceNpr: 5000,
    category: 'programming',
    tagline: 'Build Android and iPhone apps from one codebase.',
    description:
      'Learn Flutter and the Dart language by building real mobile apps: screens, navigation, state, data from the internet and everything needed to ship to an app store.',
    outcomes: [
      'Write Dart and compose Flutter widgets',
      'Build multi-screen apps with navigation and state',
      'Load and save data from the internet',
      'Prepare an app for release',
    ],
    audience: ['Learners who have finished Introduction to Programming', 'Web developers moving to mobile'],
    prerequisiteIds: ['7'],
    lessons: [
      'Why Flutter',
      'Dart essentials',
      'Widgets',
      'Layouts',
      'Navigation',
      'State',
      'Working with APIs',
      'Local storage',
      'Releasing your app',
    ],
  }),
];
