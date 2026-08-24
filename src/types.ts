export type Priority = 'Low' | 'Medium' | 'High';
export type Status = 'Pending' | 'In Progress' | 'Completed';

export interface Assignment {
  id: number;
  title: string;
  description: string;
  assignee: string;
  priority: Priority;
  status: Status;
  dueDate: string;
  createdAt: string;
}
