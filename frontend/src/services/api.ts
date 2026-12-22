import axios from "axios";
import type {
  DashboardSummary,
  DelhiMapData,
  EnvironmentalDataRecord,
  EnvironmentGridSummary,
  HealthGrid,
  Hospital,
  HospitalCapacityItem,
  HospitalOperation,
  Patient,
  RiskAssessment,
  RiskCategory,
  RiskDistribution,
  UrbanModelStatus,
  RiskModelInfo,
  RiskPredictionsResponse,
  RiskAssessmentRunResponse,
  SingleRiskPrediction,
} from "@/types";

const baseURL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";

export const api = axios.create({
  baseURL,
  timeout: 60000,
});

/**
 * The deployed backend runs on a free tier that sleeps and can take 40-90s to
 * answer its first request. A single failed GET used to leave every panel on
 * the page showing "Cannot reach the API server" until the user pressed Retry
 * on each one. Retry idempotent reads a few times with backoff instead: the
 * panel stays on its loading skeleton (which already explains the wait) and
 * fills in by itself once the backend is awake. 429 is in the list because the
 * deployed free-tier instance answers with it intermittently while it wakes.
 */
const RETRYABLE_STATUSES = new Set([429, 502, 503, 504]);
const MAX_ATTEMPTS = 4;
const RETRY_BASE_MS = 2000;

export interface RetryState {
  active: boolean;
  attempt: number;
  maxAttempts: number;
}

const IDLE_RETRY_STATE: RetryState = { active: false, attempt: 0, maxAttempts: MAX_ATTEMPTS };
let retryState: RetryState = IDLE_RETRY_STATE;
let pendingRetries = 0;
const retryListeners = new Set<(state: RetryState) => void>();

function publishRetryState(next: RetryState) {
  retryState = next;
  for (const listener of retryListeners) listener(next);
}

/** Current retry activity, for the banner that explains a slow first load. */
export function getRetryState(): RetryState {
  return retryState;
}

export function subscribeRetryState(listener: (state: RetryState) => void) {
  retryListeners.add(listener);
  listener(retryState);
  return () => {
    retryListeners.delete(listener);
  };
}

function beginRetry(attempt: number) {
  pendingRetries += 1;
  publishRetryState({ active: true, attempt, maxAttempts: MAX_ATTEMPTS });
}

function endRetry() {
  pendingRetries = Math.max(0, pendingRetries - 1);
  if (pendingRetries === 0) publishRetryState(IDLE_RETRY_STATE);
}

type RetryableConfig = { __attempt?: number; url?: string; method?: string };

api.interceptors.response.use(undefined, async (error: unknown) => {
  if (!axios.isAxiosError(error)) return Promise.reject(error);
  const config = error.config as (typeof error.config & RetryableConfig) | undefined;
  // Only GETs are safe to repeat, and /health already polls on its own.
  if (!config || (config.method ?? "").toLowerCase() !== "get") return Promise.reject(error);
  if (config.url?.includes("/health")) return Promise.reject(error);
  const status = error.response?.status;
  const retryable = !error.response || (status !== undefined && RETRYABLE_STATUSES.has(status));
  if (!retryable) return Promise.reject(error);
  const attempt = config.__attempt ?? 1;
  if (attempt >= MAX_ATTEMPTS) return Promise.reject(error);
  config.__attempt = attempt + 1;
  beginRetry(attempt + 1);
  try {
    await new Promise((resolve) => window.setTimeout(resolve, RETRY_BASE_MS * 2 ** (attempt - 1)));
    return await api.request(config);
  } finally {
    endRetry();
  }
});

export function extractErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail = (
      error.response?.data as { detail?: unknown } | undefined
    )?.detail;
    if (typeof detail === "string") return detail;
    if (error.code === "ECONNABORTED") return "The request timed out. If the backend is waking from sleep, please retry in a few moments.";
    if (error.response?.status === 429) return "The backend is rate-limiting requests right now. Give it a few seconds, then retry.";
    if (!error.response) return "Cannot reach the API server. The backend may be spinning up from sleep; please wait a few seconds and retry.";
    return `Request failed with status ${error.response.status}.`;
  }
  return error instanceof Error ? error.message : "An unexpected error occurred.";
}

export function checkHealth(): Promise<{ status: string }> {
  return api.get<{ status: string }>("/health").then((r) => r.data);
}

export function getDashboardSummary(): Promise<DashboardSummary> {
  return api.get<DashboardSummary>("/api/dashboard/summary").then((r) => r.data);
}

export function getHospitalCapacity(): Promise<HospitalCapacityItem[]> {
  return api
    .get<HospitalCapacityItem[]>("/api/dashboard/hospital-capacity")
    .then((r) => r.data);
}

export function getRiskDistribution(): Promise<RiskDistribution> {
  return api.get<RiskDistribution>("/api/dashboard/risk-distribution").then((r) => r.data);
}

export function getEnvironmentSummary(): Promise<EnvironmentGridSummary[]> {
  return api
    .get<EnvironmentGridSummary[]>("/api/dashboard/environment")
    .then((r) => r.data);
}

export function getUrbanModelStatus(): Promise<UrbanModelStatus> {
  return api.get<UrbanModelStatus>("/api/intelligence/urban-status").then((r) => r.data);
}

export function getDelhiMap(): Promise<DelhiMapData> {
  return api
    .get<DelhiMapData>("/api/map/delhi", { timeout: 60000 })
    .then((r) => r.data);
}

export interface ListParams {
  skip?: number;
  limit?: number;
}

export function getPatients(params?: ListParams & { district?: string }): Promise<Patient[]> {
  return api.get<Patient[]>("/api/patients", { params }).then((r) => r.data);
}

export function getPatient(patientId: string): Promise<Patient> {
  return api.get<Patient>(`/api/patients/${patientId}`).then((r) => r.data);
}

export function getHospitals(
  params?: ListParams & { district?: string; hospital_type?: string },
): Promise<Hospital[]> {
  return api.get<Hospital[]>("/api/hospitals", { params }).then((r) => r.data);
}

export function getHospitalOperations(
  params?: ListParams & { hospital_id?: string },
): Promise<HospitalOperation[]> {
  return api.get<HospitalOperation[]>("/api/hospital-operations", { params }).then((r) => r.data);
}

export function getHealthGrids(params?: ListParams & { district?: string }): Promise<HealthGrid[]> {
  return api.get<HealthGrid[]>("/api/health-grids", { params }).then((r) => r.data);
}

export function getEnvironmentalData(
  params?: ListParams & { grid_id?: string },
): Promise<EnvironmentalDataRecord[]> {
  return api.get<EnvironmentalDataRecord[]>("/api/environmental-data", { params }).then((r) => r.data);
}

export function getRiskAssessments(
  params?: ListParams & {
    patient_id?: string;
    grid_id?: string;
    risk_category?: RiskCategory;
  },
): Promise<RiskAssessment[]> {
  return api.get<RiskAssessment[]>("/api/risk-assessments", { params }).then((r) => r.data);
}

export function getRiskModelInfo(): Promise<RiskModelInfo> {
  return api.get<RiskModelInfo>("/api/risk/model-info").then((r) => r.data);
}

export function getRiskPredictions(): Promise<RiskPredictionsResponse> {
  return api
    .get<RiskPredictionsResponse>("/api/risk/predictions", { timeout: 60000 })
    .then((r) => r.data);
}

export function runRiskAssessment(): Promise<RiskAssessmentRunResponse> {
  return api
    .post<RiskAssessmentRunResponse>("/api/risk/run-assessment", null, {
      timeout: 60000,
    })
    .then((r) => r.data);
}

export function predictPatientRisk(patientId: string): Promise<SingleRiskPrediction> {
  return api
    .post<SingleRiskPrediction>("/api/risk/predict", { patient_id: patientId })
    .then((r) => r.data);
}