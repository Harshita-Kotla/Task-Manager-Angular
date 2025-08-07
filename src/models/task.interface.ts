export interface Task {
  id?: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed';
}

export interface CreateTaskRequest {
  title: string;
  description: string;
  status: string;
}