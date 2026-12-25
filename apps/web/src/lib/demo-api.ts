export type DemoSource = {
  mode: 'demo';
  source: string;
  calculation_basis: string;
  assumptions_key: string;
  last_updated: string;
};

export type DashboardMetric = { id: string; label_key: string; value: number; unit: string; why_key: string };
export type Bill = { id: string; period: string; amount_inr: number; units_kwh: number; max_demand_kva: number; power_factor: number; confidence: string; source: string };
export type Opportunity = { id: string; title_key: string; why_key: string; impact: { min: number | null; max: number | null; currency: string; period: string }; confidence: string; verification_required: boolean; verifier_type: string; evidence: Array<{ field: string; value: number }>; assumptions_keys: string[]; next_step_key: string; needs_information_keys?: string[] };
export type SimulationResult = DemoSource & { label_key: string; inputs: Record<string, number>; outputs: Record<string, number>; financials: Record<string, number | null>; sensitivity: Array<{ variable_key: string; low: number; high: number }>; calculation_steps: string[]; assumptions_keys: string[] };
export type UploadResult = DemoSource & { job_id: string; filename: string; content_type: string; size_bytes: number; quality: string; stages: Array<{ id: string; status: string; message_key: string }>; fields: Array<{ canonical_id: string; value: number; unit: string; confidence: number; needs_verification: boolean }>; next_step_key: string };

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) } });
  if (!response.ok) throw new Error(`api_${response.status}`);
  return (await response.json()) as T;
}

export function getDemo<T>(path: string): Promise<T> {
  return request<T>(path);
}

export function postDemo<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, { method: 'POST', body: JSON.stringify(body) });
}

export function uploadDemo(file: File): Promise<UploadResult> {
  const body = new FormData();
  body.append('file', file);
  return fetch(`${API_BASE_URL}/api/v1/demo/bills/upload`, { method: 'POST', body }).then(async (response) => {
    if (!response.ok) throw new Error(`api_${response.status}`);
    return (await response.json()) as UploadResult;
  });
}
