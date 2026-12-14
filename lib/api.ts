import type {
  AddDailyTaskPayload,
  ApiErrorBody,
  BoardResponse,
  CreateTaskPayload,
  DailyPlanItem,
  DailyPlanResponse,
  HealthResponse,
  MoveBoardItemPayload,
  RandomizeDailyPlanPayload,
  ReportGranularity,
  ReportSummaryResponse,
  ReportTrendResponse,
  Task,
  TaskListParams,
  UpdateExecutionStatusPayload,
  UpdateTaskPayload,
} from '@/types/planner';

const DEFAULT_API_BASE_URL = 'http://localhost:8080/api/v1';

export function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/+$/, '');
}

export function getHealthUrl(): string {
  const base = getApiBaseUrl();
  return base.replace(/\/api\/v1$/, '') + '/health';
}

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

type QueryValue = string | number | boolean | undefined | null;

function buildQuery(params?: Record<string, QueryValue>): string {
  if (!params) return '';
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  }
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers,
      cache: 'no-store',
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to connect to drift-planner-api';
    throw new ApiError(0, 'network_error', message);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }

  if (!res.ok) {
    const errBody = parsed as Partial<ApiErrorBody> | null;
    const code = errBody?.error || `http_${res.status}`;
    const message = errBody?.message || errBody?.error || res.statusText || 'Request failed';
    throw new ApiError(res.status, code, message);
  }

  return parsed as T;
}

export function getHealth(): Promise<HealthResponse> {
  return request<HealthResponse>(getHealthUrl());
}

export function getTasks(params?: TaskListParams): Promise<Task[]> {
  const qs = buildQuery(params as Record<string, QueryValue> | undefined);
  return request<Task[]>(`${getApiBaseUrl()}/tasks${qs}`);
}

export function getTask(id: number): Promise<Task> {
  return request<Task>(`${getApiBaseUrl()}/tasks/${id}`);
}

export function createTask(payload: CreateTaskPayload): Promise<Task> {
  return request<Task>(`${getApiBaseUrl()}/tasks`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateTask(id: number, payload: UpdateTaskPayload): Promise<Task> {
  return request<Task>(`${getApiBaseUrl()}/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteTask(id: number): Promise<void> {
  return request<void>(`${getApiBaseUrl()}/tasks/${id}`, {
    method: 'DELETE',
  });
}

export function getDailyPlan(date: string): Promise<DailyPlanResponse> {
  const qs = buildQuery({ date });
  return request<DailyPlanResponse>(`${getApiBaseUrl()}/plan/daily${qs}`);
}

export function addDailyPlanTask(payload: AddDailyTaskPayload): Promise<DailyPlanItem> {
  return request<DailyPlanItem>(`${getApiBaseUrl()}/plan/daily/tasks`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function randomizeDailyPlan(
  payload: RandomizeDailyPlanPayload
): Promise<DailyPlanResponse> {
  return request<DailyPlanResponse>(`${getApiBaseUrl()}/plan/daily/randomize`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateExecutionStatus(
  executionId: number,
  payload: UpdateExecutionStatusPayload
): Promise<DailyPlanItem> {
  return request<DailyPlanItem>(`${getApiBaseUrl()}/executions/${executionId}/status`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function getBoard(anchorDate?: string): Promise<BoardResponse> {
  const qs = buildQuery({ anchor_date: anchorDate });
  return request<BoardResponse>(`${getApiBaseUrl()}/board${qs}`);
}

export function moveBoardItem(payload: MoveBoardItemPayload): Promise<BoardResponse> {
  return request<BoardResponse>(`${getApiBaseUrl()}/board/move`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function getReportSummary(
  granularity: ReportGranularity,
  anchorDate: string
): Promise<ReportSummaryResponse> {
  const qs = buildQuery({ granularity, anchor_date: anchorDate });
  return request<ReportSummaryResponse>(`${getApiBaseUrl()}/reports/summary${qs}`);
}

export function getReportTrend(
  granularity: Exclude<ReportGranularity, 'daily'>,
  anchorDate: string
): Promise<ReportTrendResponse> {
  const qs = buildQuery({ granularity, anchor_date: anchorDate });
  return request<ReportTrendResponse>(`${getApiBaseUrl()}/reports/trend${qs}`);
}
