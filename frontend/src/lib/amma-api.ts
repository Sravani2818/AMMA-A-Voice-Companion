export interface CaptchaChallenge {
  question: string;
  captcha_token: string;
}

export interface AmmaUser {
  id: number;
  full_name: string;
  email: string;
  created_at?: string;
}

export interface AuthResponse {
  token: string;
  user: AmmaUser;
}

export interface Medication {
  id: number;
  medicine_name: string;
  dosage: string;
  frequency: string;
  schedule_time: string;
  notes: string;
  taken_today: number | boolean;
}

export interface HealthRecord {
  id: number;
  complaint: string;
  symptoms: string;
  duration: string;
  severity: string;
  additional_info: string;
  general_guidance: string;
  warning_signs: string;
  recommended_next_step: string;
  doctor_summary: string;
  created_at?: string;
}

export interface MemoryItem {
  id: number;
  title: string;
  person_or_category: string;
  description: string;
  file_name: string;
  mime_type: string;
  created_at?: string;
}

export interface EverydayItem {
  id: number;
  title: string;
  due_text: string;
  item_type: string;
  completed: number | boolean;
}

export interface EverydayNote {
  id: number;
  title: string;
  content: string;
  tag: string;
  created_at?: string;
}

export interface VoiceIntentResponse {
  intent: string;
  spoken_response: string;
  used_ai: boolean;
  mode_notice?: string | null;
  extracted?: Record<string, unknown>;
  created_record?: Record<string, unknown> | null;
  matched_items?: Array<MemoryItem | EverydayNote>;
}

export interface WorkspaceData {
  healthStatus: unknown;
  user: AmmaUser;
  medications: Medication[];
  records: HealthRecord[];
  memories: MemoryItem[];
  items: EverydayItem[];
  notes: EverydayNote[];
}

export interface SignUpPayload {
  full_name: string;
  email: string;
  password: string;
  captcha_answer: string;
  captcha_token: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  captcha_answer: string;
  captcha_token: string;
}

export interface MedicationPayload {
  medicine_name: string;
  dosage: string;
  frequency: string;
  schedule_time: string;
  notes: string;
}

export interface HealthRecordPayload {
  complaint: string;
  symptoms: string;
  duration: string;
  severity: string;
  additional_info: string;
}

export interface ReminderPayload {
  title: string;
  due_text: string;
  item_type: "task" | "reminder";
}

export interface NotePayload {
  title: string;
  content: string;
  tag: string;
}

export interface MemoryPayload {
  title: string;
  person_or_category: string;
  description: string;
  audio_file: File;
}

export interface WorkspaceQuery {
  memoryQuery: string;
  memoryCategory: string;
  noteQuery: string;
}

export class AmmaApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "AmmaApiError";
    this.status = status;
  }
}

const DEFAULT_API_BASE_URL = import.meta.env["VITE_API_BASE_URL"] || "http://localhost:8000";

export const API_BASE_URL = DEFAULT_API_BASE_URL.replace(/\/+$/, "");

export function createAmmaApi(baseUrl: string, fetcher: typeof fetch = fetch) {
  const base = baseUrl.replace(/\/+$/, "");

  const request = async <T>(
    path: string,
    options: {
      method?: string;
      token?: string;
      body?: BodyInit;
    } = {},
  ): Promise<T> => {
    const headers = new Headers();
    if (options.token) headers.set("Authorization", `Bearer ${options.token}`);
    if (typeof options.body === "string") headers.set("Content-Type", "application/json");

    const init: RequestInit = { method: options.method ?? "GET", headers };
    if (options.body !== undefined) init.body = options.body;

    const response = await fetcher(`${base}${path}`, init);
    let responseBody: unknown = {};
    try {
      responseBody = await response.json();
    } catch {
      responseBody = {};
    }

    if (!response.ok) {
      const detail =
        typeof responseBody === "object" && responseBody !== null && "detail" in responseBody
          ? responseBody.detail
          : undefined;
      const message = typeof detail === "string" ? detail : `Request failed (${response.status})`;
      throw new AmmaApiError(message, response.status);
    }

    return responseBody as T;
  };

  return {
    getCaptcha: () => request<CaptchaChallenge>("/api/auth/captcha"),
    signUp: (payload: SignUpPayload) =>
      request<AuthResponse>("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    signIn: (payload: LoginPayload) =>
      request<AuthResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    getMe: (token: string) => request<{ user: AmmaUser }>("/api/auth/me", { token }),
    getHealthStatus: () => request<unknown>("/api/health"),
    getMedications: (token: string) =>
      request<{ medications: Medication[] }>("/api/health/medications", { token }),
    createMedication: (token: string, payload: MedicationPayload) =>
      request<{ medication: Medication }>("/api/health/medications", {
        method: "POST",
        token,
        body: JSON.stringify(payload),
      }),
    updateMedication: (token: string, medicationId: number, takenToday: number) =>
      request<{ medication: Medication }>(`/api/health/medications/${medicationId}`, {
        method: "PATCH",
        token,
        body: JSON.stringify({ taken_today: takenToday }),
      }),
    deleteMedication: (token: string, medicationId: number) =>
      request<{ deleted: boolean; id: number }>(`/api/health/medications/${medicationId}`, {
        method: "DELETE",
        token,
      }),
    getHealthRecords: (token: string) =>
      request<{ records: HealthRecord[] }>("/api/health/records", { token }),
    createHealthRecord: (token: string, payload: HealthRecordPayload) =>
      request<{ record: HealthRecord }>("/api/health/records", {
        method: "POST",
        token,
        body: JSON.stringify(payload),
      }),
    deleteHealthRecord: (token: string, recordId: number) =>
      request<{ deleted: boolean; id: number }>(`/api/health/records/${recordId}`, {
        method: "DELETE",
        token,
      }),
    getMemories: (token: string, query: string, category: string) =>
      request<{ memories: MemoryItem[] }>(
        `/api/memories?q=${encodeURIComponent(query)}&category=${encodeURIComponent(category)}`,
        { token },
      ),
    createMemory: (token: string, payload: MemoryPayload) => {
      const formData = new FormData();
      formData.append("title", payload.title);
      formData.append("person_or_category", payload.person_or_category);
      formData.append("description", payload.description);
      formData.append("audio_file", payload.audio_file);
      return request<{ memory: MemoryItem }>("/api/memories", {
        method: "POST",
        token,
        body: formData,
      });
    },
    deleteMemory: (token: string, memoryId: number) =>
      request<{ deleted: boolean; id: number }>(`/api/memories/${memoryId}`, {
        method: "DELETE",
        token,
      }),
    getAudioUrl: (memoryId: number, token: string) =>
      `${base}/api/memories/${memoryId}/audio?token=${encodeURIComponent(token)}`,
    getEverydayItems: (token: string) =>
      request<{ items: EverydayItem[] }>("/api/everyday/items", { token }),
    createEverydayItem: (token: string, payload: ReminderPayload) =>
      request<{ item: EverydayItem }>("/api/everyday/items", {
        method: "POST",
        token,
        body: JSON.stringify(payload),
      }),
    updateEverydayItem: (token: string, itemId: number, completed: number) =>
      request<{ item: EverydayItem }>(`/api/everyday/items/${itemId}`, {
        method: "PATCH",
        token,
        body: JSON.stringify({ completed }),
      }),
    deleteEverydayItem: (token: string, itemId: number) =>
      request<{ deleted: boolean; id: number }>(`/api/everyday/items/${itemId}`, {
        method: "DELETE",
        token,
      }),
    getNotes: (token: string, query: string) =>
      request<{ notes: EverydayNote[] }>(`/api/everyday/notes?q=${encodeURIComponent(query)}`, {
        token,
      }),
    createNote: (token: string, payload: NotePayload) =>
      request<{ note: EverydayNote }>("/api/everyday/notes", {
        method: "POST",
        token,
        body: JSON.stringify(payload),
      }),
    deleteNote: (token: string, noteId: number) =>
      request<{ deleted: boolean; id: number }>(`/api/everyday/notes/${noteId}`, {
        method: "DELETE",
        token,
      }),
    submitVoiceIntent: (token: string, transcript: string, language: string) =>
      request<VoiceIntentResponse>("/api/voice/intent", {
        method: "POST",
        token,
        body: JSON.stringify({ transcript, language }),
      }),
    loadWorkspace: async (token: string, query: WorkspaceQuery): Promise<WorkspaceData> => {
      const [healthStatus, me, medications, records, memories, items, notes] = await Promise.all([
        request<unknown>("/api/health"),
        request<{ user: AmmaUser }>("/api/auth/me", { token }),
        request<{ medications: Medication[] }>("/api/health/medications", { token }),
        request<{ records: HealthRecord[] }>("/api/health/records", { token }),
        request<{ memories: MemoryItem[] }>(
          `/api/memories?q=${encodeURIComponent(query.memoryQuery)}&category=${encodeURIComponent(query.memoryCategory)}`,
          { token },
        ),
        request<{ items: EverydayItem[] }>("/api/everyday/items", { token }),
        request<{ notes: EverydayNote[] }>(
          `/api/everyday/notes?q=${encodeURIComponent(query.noteQuery)}`,
          { token },
        ),
      ]);

      return {
        healthStatus,
        user: me.user,
        medications: medications.medications ?? [],
        records: records.records ?? [],
        memories: memories.memories ?? [],
        items: items.items ?? [],
        notes: notes.notes ?? [],
      };
    },
  };
}

export const ammaApi = createAmmaApi(API_BASE_URL);
