import { Component, OnInit } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { TaskService } from './services/task.service';
import { TaskFormComponent } from './components/task-form/task-form.component';
import { TaskCardComponent } from './components/task-card/task-card.component';
import { NotificationComponent, Notification } from './components/notification/notification.component';
import { Task } from './models/task.interface';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, 
    TaskFormComponent, 
    TaskCardComponent, 
    NotificationComponent
  ],
  template: `
    <div class="app-container">
      <!-- Header -->
      <header class="app-header">
        <div class="header-content">
          <div class="header-info">
            <h1 class="app-title">
              <svg class="title-icon" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                <polyline points="22,4 12,14.01 9,11.01"/>
              </svg>
              Task Manager
            </h1>
            <p class="app-subtitle">Organize and track your tasks efficiently</p>
          </div>
          <div class="stats-container">
            <div class="stat-item">
              <span class="stat-number">{{ getTasksByStatus('pending').length }}</span>
              <span class="stat-label">Pending</span>
            </div>
            <div class="stat-item">
              <span class="stat-number">{{ getTasksByStatus('in-progress').length }}</span>
              <span class="stat-label">In Progress</span>
            </div>
            <div class="stat-item">
              <span class="stat-number">{{ getTasksByStatus('completed').length }}</span>
              <span class="stat-label">Completed</span>
            </div>
          </div>
        </div>
      </header>

      <!-- Main Content -->
      <main class="main-content">
        <div class="content-wrapper">
          <!-- Task Form -->
          <app-task-form
            [editingTask]="editingTask"
            (taskSubmit)="handleTaskSubmit($event)"
            (cancelEdit)="handleCancelEdit()"
          ></app-task-form>

          <!-- Filter Tabs -->
          <div class="filter-tabs">
            <button 
              class="filter-tab"
              [class.active]="currentFilter === 'all'"
              (click)="setFilter('all')"
            >
              All Tasks ({{ tasks.length }})
            </button>
            <button 
              class="filter-tab"
              [class.active]="currentFilter === 'pending'"
              (click)="setFilter('pending')"
            >
              Pending ({{ getTasksByStatus('pending').length }})
            </button>
            <button 
              class="filter-tab"
              [class.active]="currentFilter === 'in-progress'"
              (click)="setFilter('in-progress')"
            >
              In Progress ({{ getTasksByStatus('in-progress').length }})
            </button>
            <button 
              class="filter-tab"
              [class.active]="currentFilter === 'completed'"
              (click)="setFilter('completed')"
            >
              Completed ({{ getTasksByStatus('completed').length }})
            </button>
          </div>

          <!-- Tasks Grid -->
          <div class="tasks-section">
            <div class="tasks-grid" *ngIf="getFilteredTasks().length > 0">
              <app-task-card
                *ngFor="let task of getFilteredTasks()"
                [task]="task"
                (edit)="handleEditTask($event)"
                (delete)="handleDeleteTask($event)"
                (statusUpdate)="handleStatusUpdate($event)"
              ></app-task-card>
            </div>

            <!-- Empty State -->
            <div class="empty-state" *ngIf="getFilteredTasks().length === 0">
              <div class="empty-icon">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                  <polyline points="22,4 12,14.01 9,11.01"/>
                </svg>
              </div>
              <h3 class="empty-title">{{ getEmptyStateTitle() }}</h3>
              <p class="empty-description">{{ getEmptyStateDescription() }}</p>
            </div>
          </div>
        </div>
      </main>

      <!-- Notifications -->
      <app-notification
        [notifications]="notifications"
        (close)="removeNotification($event)"
      ></app-notification>

      <!-- Loading Overlay -->
      <div class="loading-overlay" *ngIf="isLoading">
        <div class="loading-content">
          <div class="spinner"></div>
          <p>Loading tasks...</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    .app-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    .app-header {
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid rgba(255, 255, 255, 0.2);
      padding: 32px 0;
    }

    .header-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .header-info {
      color: white;
    }

    .app-title {
      font-size: 32px;
      font-weight: 700;
      margin-bottom: 8px;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .title-icon {
      color: #10b981;
    }

    .app-subtitle {
      font-size: 16px;
      opacity: 0.9;
      font-weight: 400;
    }

    .stats-container {
      display: flex;
      gap: 32px;
    }

    .stat-item {
      text-align: center;
      color: white;
    }

    .stat-number {
      display: block;
      font-size: 32px;
      font-weight: 700;
      line-height: 1;
    }

    .stat-label {
      font-size: 14px;
      opacity: 0.8;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .main-content {
      padding: 40px 0 80px;
    }

    .content-wrapper {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
    }

    .filter-tabs {
      display: flex;
      gap: 4px;
      margin-bottom: 32px;
      background: rgba(255, 255, 255, 0.1);
      padding: 4px;
      border-radius: 12px;
      backdrop-filter: blur(10px);
    }

    .filter-tab {
      flex: 1;
      padding: 12px 16px;
      border: none;
      background: transparent;
      color: rgba(255, 255, 255, 0.7);
      font-size: 14px;
      font-weight: 500;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .filter-tab:hover {
      color: white;
      background: rgba(255, 255, 255, 0.1);
    }

    .filter-tab.active {
      background: white;
      color: #374151;
    }

    .tasks-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 24px;
    }

    .empty-state {
      text-align: center;
      padding: 80px 20px;
      color: rgba(255, 255, 255, 0.8);
    }

    .empty-icon {
      margin-bottom: 24px;
      opacity: 0.5;
    }

    .empty-title {
      font-size: 24px;
      font-weight: 600;
      margin-bottom: 12px;
      color: white;
    }

    .empty-description {
      font-size: 16px;
      opacity: 0.8;
    }

    .loading-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .loading-content {
      background: white;
      padding: 40px;
      border-radius: 12px;
      text-align: center;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    }

    .spinner {
      width: 40px;
      height: 40px;
      border: 4px solid #f3f4f6;
      border-top: 4px solid #3b82f6;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 16px;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    @media (max-width: 768px) {
      .header-content {
        flex-direction: column;
        gap: 24px;
        text-align: center;
      }

      .stats-container {
        gap: 24px;
      }

      .tasks-grid {
        grid-template-columns: 1fr;
        gap: 16px;
      }

      .filter-tabs {
        flex-direction: column;
      }

      .filter-tab {
        text-align: center;
      }
    }
  `]
})
export class App implements OnInit {
  tasks: Task[] = [];
  editingTask: Task | null = null;
  currentFilter: 'all' | 'pending' | 'in-progress' | 'completed' = 'all';
  isLoading = false;
  notifications: Notification[] = [];

  constructor(private taskService: TaskService) {}

  ngOnInit() {
    this.loadTasks();
  }

  loadTasks() {
    this.isLoading = true;
    this.taskService.tasks$.subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading tasks:', error);
        this.showNotification('error', 'Failed to load tasks. Please try again.');
        this.isLoading = false;
      }
    });
  }

  handleTaskSubmit(formData: any) {
    if (this.editingTask) {
      // Update existing task
      const updatedTask: Task = {
        ...this.editingTask,
        ...formData
      };
      
      this.taskService.updateTask(this.editingTask.id!, updatedTask).subscribe({
        next: () => {
          this.showNotification('success', 'Task updated successfully!');
          this.editingTask = null;
        },
        error: (error) => {
          console.error('Error updating task:', error);
          this.showNotification('error', 'Failed to update task. Please try again.');
        }
      });
    } else {
      // Create new task
      this.taskService.addTask(formData).subscribe({
        next: () => {
          this.showNotification('success', 'Task created successfully!');
        },
        error: (error) => {
          console.error('Error creating task:', error);
          this.showNotification('error', 'Failed to create task. Please try again.');
        }
      });
    }
  }

  handleEditTask(task: Task) {
    this.editingTask = task;
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  handleCancelEdit() {
    this.editingTask = null;
  }

  handleDeleteTask(taskId: string) {
    this.taskService.deleteTask(taskId).subscribe({
      next: () => {
        this.showNotification('success', 'Task deleted successfully!');
      },
      error: (error) => {
        console.error('Error deleting task:', error);
        this.showNotification('error', 'Failed to delete task. Please try again.');
      }
    });
  }

  handleStatusUpdate(event: {id: string, status: string}) {
    const task = this.tasks.find(t => t.id === event.id);
    if (task) {
      const updatedTask: Task = { ...task, status: event.status as any };
      this.taskService.updateTask(event.id, updatedTask).subscribe({
        next: () => {
          this.showNotification('success', `Task status updated to ${event.status}!`);
        },
        error: (error) => {
          console.error('Error updating task status:', error);
          this.showNotification('error', 'Failed to update task status. Please try again.');
        }
      });
    }
  }

  setFilter(filter: 'all' | 'pending' | 'in-progress' | 'completed') {
    this.currentFilter = filter;
  }

  getFilteredTasks(): Task[] {
    if (this.currentFilter === 'all') {
      return this.tasks;
    }
    return this.tasks.filter(task => task.status === this.currentFilter);
  }

  getTasksByStatus(status: string): Task[] {
    return this.tasks.filter(task => task.status === status);
  }

  getEmptyStateTitle(): string {
    switch (this.currentFilter) {
      case 'all': return 'No tasks yet';
      case 'pending': return 'No pending tasks';
      case 'in-progress': return 'No tasks in progress';
      case 'completed': return 'No completed tasks';
      default: return 'No tasks found';
    }
  }

  getEmptyStateDescription(): string {
    switch (this.currentFilter) {
      case 'all': return 'Create your first task to get started!';
      case 'pending': return 'All tasks are either in progress or completed.';
      case 'in-progress': return 'No tasks are currently being worked on.';
      case 'completed': return 'No tasks have been completed yet.';
      default: return 'Try adjusting your filters.';
    }
  }

  showNotification(type: 'success' | 'error' | 'info', message: string) {
    const notification: Notification = {
      id: Date.now().toString(),
      type,
      message
    };
    
    this.notifications.push(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      this.removeNotification(notification.id);
    }, 5000);
  }

  removeNotification(id: string) {
    this.notifications = this.notifications.filter(n => n.id !== id);
  }
}

bootstrapApplication(App, {
  providers: [
    provideHttpClient()
  ]
});