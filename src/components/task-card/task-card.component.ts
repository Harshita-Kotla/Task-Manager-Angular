import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task } from '../../models/task.interface';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="task-card" [class]="'status-' + task.status">
      <div class="task-header">
        <div class="task-status">
          <span class="status-badge" [class]="'status-' + task.status">
            {{ getStatusDisplay(task.status) }}
          </span>
        </div>
        <div class="task-actions">
          <button class="action-btn edit-btn" (click)="onEdit()" title="Edit task">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="m18.5 2.5 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
          </button>
          <button class="action-btn delete-btn" (click)="onDelete()" title="Delete task">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3,6 5,6 21,6"/>
              <path d="m19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2"/>
              <line x1="10" y1="11" x2="10" y2="17"/>
              <line x1="14" y1="11" x2="14" y2="17"/>
            </svg>
          </button>
        </div>
      </div>

      <div class="task-content">
        <h3 class="task-title">{{ task.title }}</h3>
        <p class="task-description">{{ task.description }}</p>
      </div>

      <div class="task-footer">
        <div class="status-actions">
          <button 
            *ngIf="task.status === 'pending'" 
            class="status-action-btn start-btn"
            (click)="updateStatus('in-progress')"
          >
            Start Task
          </button>
          <button 
            *ngIf="task.status === 'in-progress'" 
            class="status-action-btn complete-btn"
            (click)="updateStatus('completed')"
          >
            Mark Complete
          </button>
          <button 
            *ngIf="task.status === 'completed'" 
            class="status-action-btn reopen-btn"
            (click)="updateStatus('pending')"
          >
            Reopen Task
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .task-card {
      background: white;
      border-radius: 12px;
      padding: 24px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
      border: 1px solid #e5e7eb;
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;
    }

    .task-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 4px;
      height: 100%;
      transition: all 0.3s ease;
    }

    .task-card.status-pending::before {
      background: #3b82f6;
    }

    .task-card.status-in-progress::before {
      background: #f59e0b;
    }

    .task-card.status-completed::before {
      background: #10b981;
    }

    .task-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    }

    .task-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .status-badge {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .status-badge.status-pending {
      background: #dbeafe;
      color: #1d4ed8;
    }

    .status-badge.status-in-progress {
      background: #fef3c7;
      color: #d97706;
    }

    .status-badge.status-completed {
      background: #d1fae5;
      color: #059669;
    }

    .task-actions {
      display: flex;
      gap: 8px;
    }

    .action-btn {
      padding: 8px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .edit-btn {
      background: #f3f4f6;
      color: #6b7280;
    }

    .edit-btn:hover {
      background: #e5e7eb;
      color: #374151;
    }

    .delete-btn {
      background: #fef2f2;
      color: #dc2626;
    }

    .delete-btn:hover {
      background: #fee2e2;
      color: #b91c1c;
    }

    .task-content {
      margin-bottom: 20px;
    }

    .task-title {
      font-size: 18px;
      font-weight: 600;
      color: #1f2937;
      margin-bottom: 8px;
      line-height: 1.4;
    }

    .task-description {
      font-size: 14px;
      color: #6b7280;
      line-height: 1.6;
      margin: 0;
    }

    .task-footer {
      border-top: 1px solid #f3f4f6;
      padding-top: 16px;
    }

    .status-actions {
      display: flex;
      justify-content: flex-end;
    }

    .status-action-btn {
      padding: 8px 16px;
      border: none;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .start-btn {
      background: #dbeafe;
      color: #1d4ed8;
    }

    .start-btn:hover {
      background: #bfdbfe;
      color: #1e40af;
    }

    .complete-btn {
      background: #fef3c7;
      color: #d97706;
    }

    .complete-btn:hover {
      background: #fde68a;
      color: #b45309;
    }

    .reopen-btn {
      background: #d1fae5;
      color: #059669;
    }

    .reopen-btn:hover {
      background: #a7f3d0;
      color: #047857;
    }

    @media (max-width: 768px) {
      .task-card {
        padding: 20px;
        margin: 0 16px;
      }

      .task-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }

      .task-actions {
        align-self: flex-end;
      }
    }
  `]
})
export class TaskCardComponent {
  @Input() task!: Task;
  @Output() edit = new EventEmitter<Task>();
  @Output() delete = new EventEmitter<string>();
  @Output() statusUpdate = new EventEmitter<{id: string, status: string}>();

  getStatusDisplay(status: string): string {
    switch (status) {
      case 'pending': return 'Pending';
      case 'in-progress': return 'In Progress';
      case 'completed': return 'Completed';
      default: return status;
    }
  }

  onEdit() {
    this.edit.emit(this.task);
  }

  onDelete() {
    if (confirm('Are you sure you want to delete this task?')) {
      this.delete.emit(this.task.id!);
    }
  }

  updateStatus(newStatus: string) {
    this.statusUpdate.emit({ id: this.task.id!, status: newStatus });
  }
}