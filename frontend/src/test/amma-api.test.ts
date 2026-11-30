import { describe, expect, it } from "vitest";

import { createAmmaApi } from "@/lib/amma-api";

interface CapturedCall {
  url: string;
  init?: RequestInit;
}

function makeApi() {
  const calls: CapturedCall[] = [];
  const fetcher: typeof fetch = async (input, init) => {
    calls.push({ url: String(input), ...(init ? { init } : {}) });
    return {
      ok: true,
      status: 200,
      json: async () => ({
        token: "session-token",
        user: { id: 8, full_name: "Sravani", email: "amma@example.test" },
      }),
    } as Response;
  };

  return { api: createAmmaApi("https://amma.example.test/", fetcher), calls };
}

function getCall(calls: CapturedCall[], index: number): CapturedCall {
  const call = calls[index];
  if (!call) throw new Error(`Expected request ${index} to be recorded.`);
  return call;
}

describe("AMMA FastAPI contract", () => {
  it("keeps captcha and signup request fields on the existing endpoints", async () => {
    const { api, calls } = makeApi();
    await api.getCaptcha();
    await api.signUp({
      full_name: "Sravani Rao",
      email: "amma@example.test",
      password: "long-password",
      captcha_answer: "9",
      captcha_token: "signed-captcha-token",
    });

    const captcha = getCall(calls, 0);
    expect(captcha.url).toBe("https://amma.example.test/api/auth/captcha");
    expect(captcha.init?.method).toBe("GET");

    const signup = getCall(calls, 1);
    expect(signup.url).toBe("https://amma.example.test/api/auth/signup");
    expect(signup.init?.method).toBe("POST");
    expect(new Headers(signup.init?.headers).get("Content-Type")).toBe("application/json");
    expect(JSON.parse(String(signup.init?.body))).toEqual({
      full_name: "Sravani Rao",
      email: "amma@example.test",
      password: "long-password",
      captcha_answer: "9",
      captcha_token: "signed-captcha-token",
    });
  });

  it("keeps sign-in on the existing JWT endpoint and field names", async () => {
    const { api, calls } = makeApi();
    await api.signIn({
      email: "amma@example.test",
      password: "long-password",
      captcha_answer: "9",
      captcha_token: "signed-captcha-token",
    });

    const login = getCall(calls, 0);
    expect(login.url).toBe("https://amma.example.test/api/auth/login");
    expect(login.init?.method).toBe("POST");
    expect(JSON.parse(String(login.init?.body))).toEqual({
      email: "amma@example.test",
      password: "long-password",
      captcha_answer: "9",
      captcha_token: "signed-captcha-token",
    });
  });

  it("sends voice intent with the user's JWT and selected Indian language", async () => {
    const { api, calls } = makeApi();
    await api.submitVoiceIntent("session-token", "Amma, play a family memory", "te-IN");

    const call = getCall(calls, 0);
    expect(call.url).toBe("https://amma.example.test/api/voice/intent");
    expect(call.init?.method).toBe("POST");
    expect(new Headers(call.init?.headers).get("Authorization")).toBe("Bearer session-token");
    expect(JSON.parse(String(call.init?.body))).toEqual({
      transcript: "Amma, play a family memory",
      language: "te-IN",
    });
  });

  it("keeps memory search parameters, multipart field names, and audio token URLs", async () => {
    const { api, calls } = makeApi();
    await api.getMemories("session-token", "Amma call", "Mother");
    const file = new File(["voice"], "amma-memory.webm", { type: "audio/webm" });
    await api.createMemory("session-token", {
      title: "Morning call",
      person_or_category: "Mother",
      description: "A saved greeting",
      audio_file: file,
    });

    const search = getCall(calls, 0);
    expect(search.url).toBe("https://amma.example.test/api/memories?q=Amma%20call&category=Mother");
    expect(new Headers(search.init?.headers).get("Authorization")).toBe("Bearer session-token");

    const upload = getCall(calls, 1);
    expect(upload.url).toBe("https://amma.example.test/api/memories");
    expect(upload.init?.method).toBe("POST");
    expect(new Headers(upload.init?.headers).get("Content-Type")).toBeNull();
    const formData = upload.init?.body;
    if (!(formData instanceof FormData)) throw new Error("Memory upload must use FormData.");
    expect(formData.get("title")).toBe("Morning call");
    expect(formData.get("person_or_category")).toBe("Mother");
    expect(formData.get("description")).toBe("A saved greeting");
    expect(formData.get("audio_file")).toBe(file);
    expect(api.getAudioUrl(15, "session-token")).toBe(
      "https://amma.example.test/api/memories/15/audio?token=session-token",
    );
  });

  it("preserves numeric completion fields for medication and task toggles", async () => {
    const { api, calls } = makeApi();
    await api.updateMedication("session-token", 4, 1);
    await api.updateEverydayItem("session-token", 7, 0);

    const medication = getCall(calls, 0);
    expect(medication.url).toBe("https://amma.example.test/api/health/medications/4");
    expect(medication.init?.method).toBe("PATCH");
    expect(JSON.parse(String(medication.init?.body))).toEqual({ taken_today: 1 });

    const task = getCall(calls, 1);
    expect(task.url).toBe("https://amma.example.test/api/everyday/items/7");
    expect(task.init?.method).toBe("PATCH");
    expect(JSON.parse(String(task.init?.body))).toEqual({ completed: 0 });
  });

  it("keeps structured health, reminder, and note payload fields", async () => {
    const { api, calls } = makeApi();
    await api.createHealthRecord("session-token", {
      complaint: "Throat discomfort",
      symptoms: "Scratchy throat since yesterday",
      duration: "Since yesterday",
      severity: "Mild",
      additional_info: "No fever",
    });
    await api.createEverydayItem("session-token", {
      title: "Call home",
      due_text: "Tomorrow at 7 PM",
      item_type: "reminder",
    });
    await api.createNote("session-token", {
      title: "Family recipe",
      content: "Ask Amma for tomato pappu",
      tag: "Family",
    });

    const health = getCall(calls, 0);
    expect(health.url).toBe("https://amma.example.test/api/health/records");
    expect(JSON.parse(String(health.init?.body))).toEqual({
      complaint: "Throat discomfort",
      symptoms: "Scratchy throat since yesterday",
      duration: "Since yesterday",
      severity: "Mild",
      additional_info: "No fever",
    });

    const reminder = getCall(calls, 1);
    expect(reminder.url).toBe("https://amma.example.test/api/everyday/items");
    expect(JSON.parse(String(reminder.init?.body))).toEqual({
      title: "Call home",
      due_text: "Tomorrow at 7 PM",
      item_type: "reminder",
    });

    const note = getCall(calls, 2);
    expect(note.url).toBe("https://amma.example.test/api/everyday/notes");
    expect(JSON.parse(String(note.init?.body))).toEqual({
      title: "Family recipe",
      content: "Ask Amma for tomato pappu",
      tag: "Family",
    });
  });
});
