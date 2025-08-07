import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Task } from '../../models/task.interface';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="form-container" [class.editing]="editingTask">
      <h3 class="form-title">{{ editingTask ? 'Edit Task' : 'Add New Task' }}</h3>
      
      <form [formGroup]="taskForm" (ngSubmit)="onSubmit()" class="task-form">
        <div class="form-group">
          <label for="title" class="form-label">Title *</label>
          <input 
            type="text" 
            id="title"
            formControlName="title"
            class="form-input"
            [class.error]="taskForm.get('title')?.invalid && taskForm.get('title')?.touched"
            placeholder="Enter task title"
          >
          <div class="error-message" *ngIf="taskForm.get('title')?.invalid && taskForm.get('title')?.touched">
            Title is required and must be at least 3 characters
          </div>
        </div>

        <div class="form-group">
          <label for="description" class="form-label">Description *</label>
          <textarea 
            id="description"
            formControlName="description"
            class="form-textarea"
            [class.error]="taskForm.get('description')?.invalid && taskForm.get('description')?.touched"
            placeholder="Enter task description"
            rows="4"
          ></textarea>
          <div class="error-message" *ngIf="taskForm.get('description')?.invalid && taskForm.get('description')?.touched">
            Description is required and must be at least 10 characters
          </div>
        </div>

        <div class="form-group">
          <label for="status" class="form-label">Status</label>
          <select id="status" formControlName="status" class="form-select">
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div class="form-actions">
          <button 
            type="submit" 
            class="btn btn-primary"
            [disabled]="taskForm.invalid || isSubmitting"
          >
            <span class="btn-text">{{ isSubmitting ? 'Saving...' : (editingTask ? 'Update Task' : 'Add Task') }}</span>
          </button>
          
          <button 
            type="button" 
            class="btn btn-secondary"
            (click)="onCancel()"
            *ngIf="editingTask"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .form-container {
      background: white;
      border-radius: 16px;
      padding: 32px;
      box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
      margin-bottom: 32px;
      border: 1px solid #e5e7eb;
      transition: all 0.3s ease;
    }

    .form-container.editing {
      border-color: #3b82f6;
      box-shadow: 0 4px 24px rgba(59, 130, 246, 0.1);
    }

    .form-title {
      font-size: 24px;
      font-weight: 700;
      color: #1f2937;
      margin-bottom: 24px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .task-form {
      display: grid;
      gap: 24px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
    }

    .form-label {
      font-size: 14px;
      font-weight: 600;
      color: #374151;
      margin-bottom: 8px;
    }

    .form-input,
    .form-textarea,
    .form-select {
      padding: 12px 16px;
      border: 2px solid #e5e7eb;
      border-radius: 8px;
      font-size: 16px;
      transition: all 0.2s ease;
      outline: none;
    }

    .form-input:focus,
    .form-textarea:focus,
    .form-select:focus {
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    .form-input.error,
    .form-textarea.error {
      border-color: #ef4444;
      box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
    }

    .form-textarea {
      resize: vertical;
      min-height: 100px;
    }

    .error-message {
      font-size: 14px;
      color: #ef4444;
      margin-top: 4px;
    }

    .form-actions {
      display: flex;
      gap: 12px;
      margin-top: 8px;
    }

    .btn {
      padding: 12px 24px;
      border: none;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 48px;
    }

    .btn-primary {
      background: linear-gradient(135deg, #3b82f6, #1d4ed8);
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: linear-gradient(135deg, #2563eb, #1e40af);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
    }

    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
    }

    .btn-secondary {
      background: #f3f4f6;
      color: #374151;
      border: 1px solid #d1d5db;
    }

    .btn-secondary:hover {
      background: #e5e7eb;
      transform: translateY(-1px);
    }

    @media (max-width: 768px) {
      .form-container {
        padding: 24px;
        margin: 0 16px 24px;
      }

      .form-actions {
        flex-direction: column;
      }

      .btn {
        width: 100%;
      }
    }
  `]
})
export class TaskFormComponent implements OnInit {
  @Input() editingTask: Task | null = null;
  @Output() taskSubmit = new EventEmitter<any>();
  @Output() cancelEdit = new EventEmitter<void>();

  taskForm: FormGroup;
  isSubmitting = false;

  constructor(private fb: FormBuilder) {
    this.taskForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      status: ['pending']
    });
  }

  ngOnInit() {
    if (this.editingTask) {
      this.taskForm.patchValue({
        title: this.editingTask.title,
        description: this.editingTask.description,
        status: this.editingTask.status
      });
    }
  }

  onSubmit() {
    if (this.taskForm.valid) {
      this.isSubmitting = true;
      const formValue = this.taskForm.value;
      
      setTimeout(() => {
        this.taskSubmit.emit(formValue);
        if (!this.editingTask) {
          this.taskForm.reset({ status: 'pending' });
        }
        this.isSubmitting = false;
      }, 500);
    }
  }

  onCancel() {
    this.cancelEdit.emit();
    this.taskForm.reset({ status: 'pending' });
  }
}