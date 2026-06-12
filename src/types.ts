export interface TaskItem {
  id: string;
  text: string;
  isCompleted: boolean;
}

export interface AttachmentItem {
  id: string;
  name: string;
  size: string;
  type: string;
  url?: string;
}

export type NoteFolder = 'work' | 'personal' | 'projects' | 'ideas' | 'archive' | 'trash';

export type NoteStatus = 'Backlog' | 'In Progress' | 'Completed' | 'To Review';

export interface Note {
  id: string;
  title: string;
  content: string;
  folder: NoteFolder;
  tags: string[];
  isPinned: boolean;
  isFavorite: boolean;
  status: NoteStatus;
  createdAt: number;
  updatedAt: number;
  tasks: TaskItem[];
  attachments: AttachmentItem[];
}

export type ActiveTab = 'notes' | 'tasks' | 'calendar' | 'settings';

export interface UserProfile {
  name: string;
  email: string;
  avatarUrl: string;
  status: 'online' | 'away' | 'invisible';
  role?: string;
}

