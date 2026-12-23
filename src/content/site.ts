// All the wording on the site lives here.

export const person = {
  name: 'Nha Do',
  title: 'Data & AI Engineer',
  tagline: 'I turn messy data into systems people can trust.',
  description:
    'Nha Do is a Data & AI Engineer who builds cloud pipelines, data models and AI agents at enterprise scale.',
  location: 'Dallas, Texas',
  email: 'nhado401@gmail.com',
  resume: '/files/NhaDo_Resume.pdf',
  linkedin: 'https://www.linkedin.com/in/nhado401/',
  github: 'https://github.com/nhado401',
  blog: 'https://nhavtdo.wordpress.com/',
};

export const menu = [
  { label: 'About', href: '#about' },
  { label: 'Experience', href: '#att' },
  { label: 'Notes', href: '#notes' },
  { label: 'Contact', href: '#contact' },
];

// The hidden pattern on the first screen, one step per click: noise, UCLA, Georgia Tech, AT&T.
export const pattern = [
  {
    button: 'Find the pattern',
    text: 'There’s something hidden in this noise. Move across the dots, or let me sort them out.',
    alt: 'Scattered dots with no visible pattern',
  },
  {
    button: 'Keep going',
    text: 'A signal. At UCLA, I learned to separate it from the noise.',
    alt: 'Dots arranged as a clean wave',
  },
  {
    button: 'What’s next?',
    text: 'A neural network. At Georgia Tech, I study how machines learn.',
    alt: 'Dots arranged as a neural network',
  },
  {
    button: 'Scramble it again',
    text: 'A data model. At AT&T, I give scattered data a structure people can rely on.',
    alt: 'Dots arranged as five connected data tables',
  },
];

export const about = {
  heading: 'About me',
  photoAlt: 'Nha Do smiling in front of a brick wall',
  paragraphs: [
    'I build scalable, automated systems that turn fragmented data into reliable products. My work covers the whole path, from cloud pipelines to AI agents, and supports decisions across a Fortune 50 company.',
    'I started in electrical engineering at UCLA. Today I’m also pursuing a master’s in computer science at Georgia Tech, focused on machine learning and AI systems.',
  ],
};

// Most recent first. `dots` picks the dot picture: model, net or wave.
export const places = [
  {
    id: 'att',
    logo: 'att',
    logoWidth: 170,
    name: 'AT&T',
    role: 'Data & AI Engineer',
    dates: '2023 – Present',
    dots: 'model',
    dotsAlt: 'Dots arranged as connected data tables',
    headline: 'Data and AI systems at enterprise scale',
    summary:
      'I design and build the cloud pipelines, data models and AI agents behind enterprise data products. They support analytics, machine learning and leadership decisions, with governance and SOX compliance built in.',
    results: [
      { value: '$9B+ in quarterly revenue', text: 'Covered by a data model I led, now leadership’s single source of truth.' },
      { value: '$60M in annual savings', text: 'Credited to analytics, ML and GenAI applications fed by my pipelines.' },
      { value: '2,000+ hours a year', text: 'Of manual review eliminated, for nearly 2 million subscribers.' },
      { value: 'Hundreds of hours', text: 'Of engineering time saved by AI agents that automate data discovery.' },
    ],
  },
  {
    id: 'gatech',
    logo: 'gatech',
    logoWidth: 260,
    name: 'Georgia Institute of Technology',
    role: 'M.S. in Computer Science',
    dates: '2025 – Present',
    dots: 'net',
    dotsAlt: 'Dots arranged as a neural network',
    headline: 'Going deeper into machine learning and AI',
    summary:
      'My master’s focuses on machine learning and AI systems: how models learn, how to evaluate them honestly, and how to make them work within real limits.',
    results: [
      { value: '31% higher Macro-F1', text: 'From tuning how a neural network learns, on a highly imbalanced dataset.' },
      { value: 'Clearer AI decisions', text: 'From an LLM design that pairs fast and slow reasoning.' },
    ],
  },
  {
    id: 'ucla',
    logo: 'ucla',
    logoWidth: 250,
    name: 'UCLA Samueli School of Engineering',
    role: 'B.S. in Electrical Engineering',
    dates: '2020 – 2022',
    dots: 'wave',
    dotsAlt: 'Dots arranged as a clean wave',
    headline: 'A foundation in signals, data and machine learning',
    summary:
      'I studied electrical engineering, specializing in digital signal processing, data analytics and applied machine learning.',
    results: [
      { value: '94.8% accuracy', text: 'Classifying leaf disease with a neural network on a 1 MB device.' },
      { value: 'Speech recognition research', text: 'Trained and evaluated Transformer models on children’s dialects.' },
    ],
  },
] as const;

export const notes = {
  heading: 'Technical notes',
  intro: 'What I tested and what I found.',
  items: [
    { title: 'Cognitive stock analysis with an LLM', file: '/files/TermProject_Final_NhaDo.pdf', text: 'Fast and slow reasoning together gave steadier recommendations than either one alone.' },
    { title: 'Optimization and uncertainty', file: '/files/REVISED_OL_REPORT_NDO46.pdf', text: 'The optimizer mattered most. Switching it raised Macro-F1 from 0.518 to 0.679.' },
    { title: 'Supervised learning', file: '/files/SL_REPORT_NDO46.pdf', text: 'Four algorithms on an imbalanced forest dataset. An SVM beat the neural network.' },
    { title: 'Unsupervised learning', file: '/files/UL_REPORT_NDO46.pdf', text: 'Cleaner clusters rarely led to better predictions.' },
    { title: 'Machine learning on a 1 MB board', file: '/files/Embedded_ML_System.pdf', text: '94.8% accuracy at spotting and classifying apple leaf disease, with no cloud.' },
    { title: 'Linear regression', file: '/files/Linear_Regression.pdf', text: 'From the math to predicting house prices.' },
    { title: 'LeetCode (In Progress)', file: '/files/Leetcode.pdf', text: 'Problems in databases, data structures and algorithms.' },
  ],
};

export const offTheClock = {
  heading: 'Off the clock',
  text: 'When I’m not building, I’m usually writing or playing sports. I grew up in Vietnam, and my blog, mostly in Vietnamese, is where I share stories about career and life.',
  link: 'Visit my blog',
  dotsAlt: 'Dots forming a pickleball paddle, then a pencil that writes a line',
};
