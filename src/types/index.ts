export interface Reporter {
  id: string;
  name: string;
  phone: string;
  email: string;
}

export interface Assignee {
  id: string;
  name: string;
}

export interface TaskUpdate {
  date: string;
  text: string;
  images?: string[];
}

export type TaskStatus = 'open' | 'assigned' | 'in-progress' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  date: string;
  location: string;
  sublocation: string;
  reporter: Reporter;
  assignee?: Assignee | null;
  images: string[];
  updates: TaskUpdate[];
}