import { Note } from '../types';

export const SEED_NOTES: Note[] = [
  {
    id: 'note-1',
    title: 'Project Brainstorming 🚀',
    content: `### Ideas for the new productivity app:

* **AI-powered task suggestions**: Automate subtask creation based on note titles and keywords.
* **Real-time collaboration**: Fast, offline-first sync with elegant cursor presences.
* **Beautiful and minimal design**: Deep navy workspace, custom typography, subtle shadows.
* **Cross-platform sync**: Instant backup across mobile, web & desktop.
* **Advanced analytics dashboard**: Track productivity flow state and streak indicators.

---

### Next Steps & Action Items

We must complete the wireframes and define the color token schema before initiating developer sprints next Monday. Let's research library candidates for animations (like Motion) and data visualizations (D3/Recharts).`,
    folder: 'work',
    tags: ['Work', 'SaaS', 'Design'],
    isPinned: true,
    isFavorite: true,
    status: 'In Progress',
    createdAt: 1715509800000, // May 12, 2024, 10:30 AM
    updatedAt: 1715514300000, // May 12, 2024, 11:45 AM
    tasks: [
      { id: 't1', text: 'Research AI integration options', isCompleted: true },
      { id: 't2', text: 'Create high-fidelity wireframes', isCompleted: false },
      { id: 't3', text: 'Set up development environment & core repo', isCompleted: false },
      { id: 't4', text: 'Define branding strategy & logo variations', isCompleted: true }
    ],
    attachments: [
      { id: 'a1', name: 'dashboard.png', size: '1.2 MB', type: 'image/png' },
      { id: 'a2', name: 'api-specification.md', size: '15 KB', type: 'text/markdown' }
    ]
  },
  {
    id: 'note-2',
    title: 'Design System Guidelines 🎨',
    content: `### Colors, typography, components...

Our design system focuses on **architectural honesty** and **calming dark themes**. Here is our color palette specifications:

- **Primary Background**: \`rgb(11, 14, 23)\` (Deep space navy)
- **Secondary Card**: \`rgba(22, 28, 45, 0.7)\` (Muted canvas with blur)
- **Accent Glow**: \`rgba(139, 92, 246, 0.4)\` (Neon purple/violet shimmer)
- **Text Standard**: \`rgb(243, 244, 246)\` (Off-white / high-contrast readability)

### Typography Hierarchy

- **Title**: \`Space Grotesk\`, 32px, bold, tracking-tight.
- **Body**: \`Inter\`, 15px, line-height 1.625.
- **Code**: \`JetBrains Mono\`, 13px, comfortable horizontal tracking.`,
    folder: 'projects',
    tags: ['Design', 'Work'],
    isPinned: true,
    isFavorite: false,
    status: 'To Review',
    createdAt: 1715424000000, // 2 days ago
    updatedAt: 1715431200000,
    tasks: [
      { id: 't5', text: 'Audit accessible contrast ratios (WCAG 2.1 AAA)', isCompleted: true },
      { id: 't6', text: 'Define mobile-first layouts & touch breakpoints', isCompleted: false }
    ],
    attachments: [
      { id: 'a3', name: 'design-tokens.json', size: '4.2 KB', type: 'application/json' }
    ]
  },
  {
    id: 'note-3',
    title: 'Meeting Notes - 12/05 👥',
    content: `### Discussed the new features and milestones:

* **Sponsor engagement**: Discussed funding tiers, roadmap priorities, and custom enterprise deployments.
* **Database performance**: Optimization of Firestore writes and robust local query filters.
* **Integrations**: Connect OAuth seamlessly to external platforms.

**Present during the call**:
* @Alex (Lead Designer)
* @Sarah (Product Owner)
* @James (Backend Architect)`,
    folder: 'work',
    tags: ['Work', 'Meeting'],
    isPinned: false,
    isFavorite: false,
    status: 'Completed',
    createdAt: 1715494800000, // Yesterday
    updatedAt: 1715502000000,
    tasks: [
      { id: 't7', text: 'Send meeting minutes to stakeholders', isCompleted: true },
      { id: 't8', text: 'Create Jira tasks for the engineering sprint', isCompleted: true }
    ],
    attachments: []
  },
  {
    id: 'note-4',
    title: 'Personal Goals 2026 🎯',
    content: `### Focus areas for this year:

1. **Fitness & Health**: Run a half-marathon, complete weekly calisthenics routines, drink 2.5L water daily.
2. **Knowledge**: Read 18 books (mix of sci-fi, design philosophy, and business biographies).
3. **Skill Development**: Master advanced UI rendering, shaders, and complex state synchronization architectures.
4. **Relaxation**: Dedicate Sunday mornings to hiking, digital detoxing, and breathing exercises.`,
    folder: 'personal',
    tags: ['Personal', 'Mindfulness'],
    isPinned: false,
    isFavorite: true,
    status: 'In Progress',
    createdAt: 1715313600000, // 3 days ago
    updatedAt: 1715320800000,
    tasks: [
      { id: 't9', text: 'Register for November marathon event', isCompleted: false },
      { id: 't10', text: 'Complete reading "Atomic Habits"', isCompleted: true },
      { id: 't11', text: 'Practice 15 minutes breathing exercises every morning', isCompleted: false }
    ],
    attachments: []
  },
  {
    id: 'note-5',
    title: 'Book Recommendations 📚',
    content: `### Top productivity & design books to read:

* **Atomic Habits** by James Clear (Status: Read ✅)
  - *Key takeaway*: Tiny 1% daily improvements stack exponentially over 365 days.
* **The Design of Everyday Things** by Don Norman (Status: In Progress 📖)
  - *Key takeaway*: Bad design is almost always a system error, not user error. Provide feedback and discoverability.
* **Refactoring UI** by Adam Wathan & Steve Schoger (Status: Read ✅)
  - *Key takeaway*: Design with tactics, not talent. Leverage visual hierarchy, depth, and contrast rules.`,
    folder: 'ideas',
    tags: ['Ideas', 'Readlist'],
    isPinned: false,
    isFavorite: false,
    status: 'Backlog',
    createdAt: 1715241600000, // 4 days ago
    updatedAt: 1715243400000,
    tasks: [
      { id: 't12', text: 'Buy "Show Your Work" by Austin Kleon', isCompleted: false }
    ],
    attachments: []
  },
  {
    id: 'note-6',
    title: 'Travel Plan - Tokyo 🇯🇵',
    content: `### 10-Day exploration itinerary:

* **Shibuya & Harajuku**: Neon streetlights, sushi crawls, shopping for stationery books.
* **Akihabara**: Electronic alleys, retro gaming centers, and dynamic tech stores.
* **Kyoto transition**: Take the rapid bullet train, enjoy pristine tea gardens and shrines.
* **Mount Fuji hike**: Sunrise views above the clouds, hot springs in Hakone.

Ensure passport is renewed and travel insurance is finalized with complete coverage documents.`,
    folder: 'ideas',
    tags: ['Personal', 'Travel'],
    isPinned: false,
    isFavorite: false,
    status: 'In Progress',
    createdAt: 1714813200000, // 1 week ago
    updatedAt: 1714813200000,
    tasks: [
      { id: 't13', text: 'Book return flight tickets', isCompleted: true },
      { id: 't14', text: 'Exchange Yen currencies at local bank', isCompleted: false },
      { id: 't15', text: 'Research affordable Ryokan stays in Hakone', isCompleted: false }
    ],
    attachments: []
  },
  {
    id: 'note-7',
    title: 'Archived Dashboard Specs 💾',
    content: `### Old system specifications:
    
- Rails-based core backend
- Bootstrap 4 CSS framework representation
- PostgreSQL direct connections (non-replicated)
- Muted standard visual theme.
- Outdated API keys.`,
    folder: 'archive',
    tags: ['Archive', 'Work'],
    isPinned: false,
    isFavorite: false,
    status: 'Completed',
    createdAt: 1704104400000,
    updatedAt: 1704111600000,
    tasks: [],
    attachments: []
  }
];
