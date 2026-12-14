export type TaskType = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'one_time';

export type TaskCategory = 'Health' | 'Learning' | 'Works' | 'Home' | 'Games';

export type TaskStatus = 'open' | 'pending' | 'done' | 'dropped';

export type PlanSource = 'planned' | 'randomized' | 'manual';

export type BoardColumnKey =
  | 'open_task'
  | 'today'
  | 'tomorrow'
  | 'in_two_days'
  | 'next_week';

export type ReportGranularity = 'daily' | 'weekly' | 'monthly' | 'quarterly';

export type TaskSortField =
  | 'created_at'
  | 'weight'
  | 'scheduled_date'
  | 'due_date'
  | 'title';

export type SortOrder = 'asc' | 'desc';

export interface ApiErrorBody {
  error: string;
  message?: string;
}

export interface HealthResponse {
  status: string;
  database: string;
  timezone: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  type: TaskType;
  category: TaskCategory;
  status: TaskStatus;
  source: PlanSource;
  scheduled_date: string | null;
  due_date: string | null;
  is_recurring: boolean;
  weight: number;
  cooldown_days: number;
  is_randomizable: boolean;
  is_active: boolean;
  completed_at: string | null;
  dropped_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaskListParams {
  type?: TaskType;
  category?: TaskCategory;
  status?: TaskStatus;
  is_randomizable?: boolean;
  is_active?: boolean;
  q?: string;
  sort_by?: TaskSortField;
  order?: SortOrder;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  type: TaskType;
  category: TaskCategory;
  status?: TaskStatus;
  source?: PlanSource;
  scheduled_date?: string | null;
  due_date?: string | null;
  is_recurring?: boolean;
  weight?: number;
  cooldown_days?: number;
  is_randomizable?: boolean;
}

export type UpdateTaskPayload = Partial<CreateTaskPayload> & {
  is_active?: boolean;
};

export interface DailyProgressSummary {
  total: number;
  done: number;
  pending: number;
  open: number;
  dropped: number;
  completion_rate: number;
}

export interface DailyPlanItem {
  id: number;
  task_id: number;
  title: string;
  description?: string;
  type: TaskType;
  category: TaskCategory;
  status: TaskStatus;
  source: PlanSource;
  notes: string;
  execution_date: string;
  completed_at?: string | null;
  dropped_at?: string | null;
}

export interface WeeklyTaskSummary {
  id: number;
  task_id?: number;
  title: string;
  category: TaskCategory;
  status: TaskStatus;
  scheduled_date?: string | null;
  due_date?: string | null;
}

export interface DailyPlanResponse {
  date: string;
  has_plan: boolean;
  summary: DailyProgressSummary;
  reroll_remaining: number;
  max_reroll: number;
  items: DailyPlanItem[];
  weekly_tasks: WeeklyTaskSummary[];
  warning?: string;
}

export interface AddDailyTaskPayload {
  date: string;
  task_id?: number;
  title?: string;
  description?: string;
  category?: TaskCategory;
  notes?: string;
}

export interface RandomizeDailyPlanPayload {
  date: string;
  count: number;
  category?: TaskCategory;
  is_reroll?: boolean;
}

export interface UpdateExecutionStatusPayload {
  status: TaskStatus;
  notes?: string;
}

export interface BoardCard {
  id: number;
  task_id: number;
  execution_id?: number | null;
  title: string;
  description?: string;
  category: TaskCategory;
  type: TaskType;
  status: TaskStatus;
  scheduled_date?: string | null;
  due_date?: string | null;
}

export type BoardColumns = Record<BoardColumnKey, BoardCard[]>;

export interface BoardResponse {
  anchor_date: string;
  columns: BoardColumns;
}

export interface MoveBoardItemPayload {
  task_id: number;
  execution_id?: number | null;
  target_column: BoardColumnKey;
  status?: TaskStatus;
  anchor_date?: string;
}

export interface SourceBreakdown {
  planned: number;
  randomized: number;
  manual: number;
}

export interface CategoryBreakdownItem {
  category: TaskCategory;
  total: number;
  done: number;
  pending: number;
  open: number;
  dropped: number;
  completion_rate: number;
}

export interface ReportSummaryResponse {
  granularity: ReportGranularity;
  anchor_date: string;
  start_date: string;
  end_date: string;
  label: string;
  total_count: number;
  done_count: number;
  pending_count: number;
  open_count: number;
  dropped_count: number;
  completion_rate: number;
  source_breakdown: SourceBreakdown;
  category_breakdown: CategoryBreakdownItem[];
}

export interface ReportTrendPoint {
  label: string;
  start_date: string;
  end_date: string;
  total_count: number;
  done_count: number;
  pending_count: number;
  open_count: number;
  dropped_count: number;
  completion_rate: number;
}

export interface ReportTrendResponse {
  granularity: Exclude<ReportGranularity, 'daily'>;
  anchor_date: string;
  points: ReportTrendPoint[];
}
