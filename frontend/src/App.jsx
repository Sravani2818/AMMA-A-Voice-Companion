import React, { useEffect, useRef, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
const TOKEN_STORAGE_KEY = "amma_auth_token";
const USER_STORAGE_KEY = "amma_auth_user";

const CATEGORY_OPTIONS = ["Mother", "Father", "Family", "Singing", "Motivation", "General"];

function ResponsiveAmbientScreen() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      <div className="animate-glow-a absolute -top-24 -left-20 w-[28rem] h-[28rem] rounded-full bg-emerald-800/10 blur-3xl" />
      <div className="animate-glow-b top-1/3 -right-24 w-[30rem] h-[30rem] rounded-full bg-lime-600/10 blur-3xl absolute" />
      <div className="animate-glow-a absolute -bottom-24 left-1/4 w-[26rem] h-[26rem] rounded-full bg-teal-900/10 blur-3xl" />

      <svg
        className="animate-note-drift hidden md:block absolute top-28 right-[7%] w-9 h-9 text-[#143626]/25"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
      </svg>
    </div>
  );
}

function StethoscopeBadge() {
  return (
    <div
      className="animate-float-gentle inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[#E4F0E8] border border-[#C2D7C9] text-[#143626] shrink-0"
      title="AMMA Health — Doctor Stethoscope"
    >
      <svg
        className="w-5 h-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3" />
        <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4" />
        <circle cx="20" cy="10" r="2" />
      </svg>
    </div>
  );
}

function MotherEmbraceIllustration() {
  return (
    <div
      className="animate-float-gentle inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#E4F0E8] border border-[#C2D7C9] text-[#143626] shrink-0"
      title="AMMA Memories — Mother & Family"
    >
      <svg className="w-7 h-7" viewBox="0 0 48 48" fill="none">
        <circle cx="19" cy="14" r="5.5" fill="#143626" />
        <path
          d="M11 38C11 29.5 14.5 24 19.5 24C24.5 24 28 29.5 28 38"
          stroke="#143626"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="31" cy="21" r="4" fill="#2D6A4F" />
        <path
          d="M25.5 38C25.5 32.2 28 28.5 31.2 28.5C34.4 28.5 37 32.2 37 38"
          stroke="#2D6A4F"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M25 11.2C25 9.9 26.2 9 27.4 9C28.2 9 28.8 9.4 29.1 9.9C29.4 9.4 30 9 30.8 9C32 9 33.2 9.9 33.2 11.2C33.2 13.1 29.1 15.6 29.1 15.6C29.1 15.6 25 13.1 25 11.2Z"
          fill="#40916C"
        />
      </svg>
    </div>
  );
}

function MusicNotesCluster({ active = false }) {
  return (
    <div className="inline-flex items-center gap-1 text-[#143626]" aria-hidden="true">
      <svg
        className={`w-4 h-4 ${active ? "animate-note-drift text-[#143626]" : "text-[#2D6A4F]/75"}`}
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
      </svg>
      <svg
        className={`w-3.5 h-3.5 ${active ? "animate-note-drift text-[#2D6A4F]" : "text-[#40916C]/70"}`}
        style={{ animationDelay: "0.45s" }}
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M9 17.5a2.5 2.5 0 1 1-2.5-2.5c.9 0 1.7.48 2.14 1.2L8.64 6 19 4v11.5a2.5 2.5 0 1 1-2.5-2.5c.82 0 1.55.4 2 1.02V7.2l-8.36 1.6v8.7Z" />
      </svg>
    </div>
  );
}

function VoiceEqualizer({ active, alertTone = false }) {
  const heights = [35, 78, 100, 62, 90, 48, 72];
  return (
    <div className="flex items-center justify-center gap-1 h-7 px-1.5" aria-hidden="true">
      {heights.map((pct, i) => (
        <span
          key={i}
          style={{
            height: `${Math.max(7, Math.round((pct / 100) * 24))}px`,
            animationDelay: `${i * 105}ms`,
          }}
          className={`w-1 rounded-full transition-all duration-200 ${
            alertTone ? "bg-[#9B2C2C]" : "bg-[#143626]"
          } ${active ? "animate-bar-bounce opacity-90" : "h-1.5 opacity-25"}`}
        />
      ))}
    </div>
  );
}

export default function App() {
  // Auth state
  const [authToken, setAuthToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || "");
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [authMode, setAuthMode] = useState("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captchaQuestion, setCaptchaQuestion] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // App state
  const [activeTab, setActiveTab] = useState("overview");
  const [healthStatus, setHealthStatus] = useState(null);

  // Voice state
  const [language, setLanguage] = useState("en-IN");
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [spokenResponse, setSpokenResponse] = useState("");
  const [lastIntentInfo, setLastIntentInfo] = useState(null);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [statusBanner, setStatusBanner] = useState("");
  const [errorBanner, setErrorBanner] = useState("");

  // Health state
  const [medications, setMedications] = useState([]);
  const [healthRecords, setHealthRecords] = useState([]);
  const [medForm, setMedForm] = useState({
    medicine_name: "",
    dosage: "",
    frequency: "Daily",
    schedule_time: "Morning",
    notes: "",
  });
  const [symptomForm, setSymptomForm] = useState({
    complaint: "",
    symptoms: "",
    duration: "",
    severity: "Mild",
    additional_info: "",
  });

  // Memories state
  const [memories, setMemories] = useState([]);
  const [memorySearch, setMemorySearch] = useState("");
  const [memoryCategoryFilter, setMemoryCategoryFilter] = useState("All");
  const [memTitle, setMemTitle] = useState("");
  const [memCategory, setMemCategory] = useState("Mother");
  const [memDescription, setMemDescription] = useState("");
  const [memFile, setMemFile] = useState(null);
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [uploadingMemory, setUploadingMemory] = useState(false);
  const [activeAudioId, setActiveAudioId] = useState(null);
  const [pendingAutoPlayId, setPendingAutoPlayId] = useState(null);

  // Everyday state
  const [everydayItems, setEverydayItems] = useState([]);
  const [notes, setNotes] = useState([]);
  const [noteSearch, setNoteSearch] = useState("");
  const [taskForm, setTaskForm] = useState({ title: "", due_text: "Today", item_type: "task" });
  const [noteForm, setNoteForm] = useState({ title: "", content: "", tag: "General" });

  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioRefs = useRef({});

  const authHeaders = (extra = {}) => ({
    ...extra,
    Authorization: `Bearer ${authToken}`,
  });

  const loadCaptcha = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/captcha`);
      if (res.ok) {
        const data = await res.json();
        setCaptchaQuestion(data.question || "");
        setCaptchaToken(data.captcha_token || "");
        setCaptchaAnswer("");
      }
    } catch {
      setAuthError("Could not load captcha challenge. Check backend connection.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setAuthToken("");
    setCurrentUser(null);
    setSpokenResponse("");
    setLastIntentInfo(null);
    setTranscript("");
    setPendingAutoPlayId(null);
    loadCaptcha();
  };

  const speakText = (text) => {
    if (!autoSpeak || !text || typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = language;
      utter.rate = 0.98;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore unsupported speech synthesis
    }
  };

  const playMemoryAudioNow = async (memoryId) => {
    setActiveAudioId(memoryId);
    const el = audioRefs.current[memoryId];
    if (!el) return;
    try {
      el.currentTime = 0;
      await el.play();
    } catch {
      setStatusBanner("Audio selected—click play on the player if autoplay is blocked.");
    }
  };

  useEffect(() => {
    if (pendingAutoPlayId == null) return;
    const timer = setTimeout(() => {
      playMemoryAudioNow(pendingAutoPlayId);
      setPendingAutoPlayId(null);
    }, 150);
    return () => clearTimeout(timer);
  }, [pendingAutoPlayId, memories, activeTab]);

  const refreshAllData = async (
    tokenOverride = authToken,
    memQ = memorySearch,
    memCat = memoryCategoryFilter,
    noteQ = noteSearch
  ) => {
    if (!tokenOverride) return;
    const headers = { Authorization: `Bearer ${tokenOverride}` };
    try {
      const [hRes, meRes, medsRes, recsRes, memsRes, itemsRes, notesRes] = await Promise.all([
        fetch(`${API_BASE}/api/health`),
        fetch(`${API_BASE}/api/auth/me`, { headers }),
        fetch(`${API_BASE}/api/health/medications`, { headers }),
        fetch(`${API_BASE}/api/health/records`, { headers }),
        fetch(
          `${API_BASE}/api/memories?q=${encodeURIComponent(memQ)}&category=${encodeURIComponent(memCat)}`,
          { headers }
        ),
        fetch(`${API_BASE}/api/everyday/items`, { headers }),
        fetch(`${API_BASE}/api/everyday/notes?q=${encodeURIComponent(noteQ)}`, { headers }),
      ]);

      if (meRes.status === 401) {
        handleLogout();
        return;
      }
      if (meRes.ok) {
        const meData = await meRes.json();
        if (meData.user) {
          setCurrentUser(meData.user);
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(meData.user));
        }
      }
      if (hRes.ok) setHealthStatus(await hRes.json());
      if (medsRes.ok) {
        const d = await medsRes.json();
        setMedications(d.medications || []);
      }
      if (recsRes.ok) {
        const d = await recsRes.json();
        setHealthRecords(d.records || []);
      }
      if (memsRes.ok) {
        const d = await memsRes.json();
        setMemories(d.memories || []);
      }
      if (itemsRes.ok) {
        const d = await itemsRes.json();
        setEverydayItems(d.items || []);
      }
      if (notesRes.ok) {
        const d = await notesRes.json();
        setNotes(d.notes || []);
      }
    } catch (err) {
      setErrorBanner(`Could not connect to backend: ${err.message}`);
    }
  };

  useEffect(() => {
    if (authToken) {
      refreshAllData(authToken);
    } else {
      loadCaptcha();
    }
  }, [authToken]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const endpoint = authMode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const bodyPayload =
        authMode === "signup"
          ? {
              full_name: fullName.trim(),
              email: email.trim(),
              password,
              captcha_answer: captchaAnswer.trim(),
              captcha_token: captchaToken,
            }
          : {
              email: email.trim(),
              password,
              captcha_answer: captchaAnswer.trim(),
              captcha_token: captchaToken,
            };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload),
      });
      const data = await res.json();
      if (!res.ok) {
        await loadCaptcha();
        throw new Error(data.detail || "Authentication failed.");
      }

      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
      setCurrentUser(data.user);
      setAuthToken(data.token);
      setPassword("");
      setCaptchaAnswer("");
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const submitVoiceTranscript = async (spokenText) => {
    const clean = (spokenText || "").trim();
    if (!clean) {
      setErrorBanner("Please speak or type a message first.");
      return;
    }
    setErrorBanner("");
    setStatusBanner("");
    setVoiceLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/voice/intent`, {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ transcript: clean, language }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || `Request failed (${res.status})`);
      }
      setSpokenResponse(data.spoken_response || "");
      setLastIntentInfo(data);
      if (data.mode_notice) {
        setStatusBanner(data.mode_notice);
      }

      if (data.intent === "add_medication" || data.intent === "health_concern") {
        speakText(data.spoken_response || "");
        setActiveTab("health");
      } else if (data.intent === "play_memory") {
        setActiveTab("memories");
        if (data.matched_items && data.matched_items.length > 0) {
          const targetId = data.matched_items[0].id;
          setActiveAudioId(targetId);
          setPendingAutoPlayId(targetId);
        } else {
          speakText(data.spoken_response || "");
        }
      } else if (
        data.intent === "add_reminder_task" ||
        data.intent === "add_note" ||
        data.intent === "retrieve_note"
      ) {
        speakText(data.spoken_response || "");
        setActiveTab("everyday");
      } else {
        speakText(data.spoken_response || "");
      }

      await refreshAllData(authToken);
    } catch (err) {
      setErrorBanner(err.message);
    } finally {
      setVoiceLoading(false);
    }
  };

  const toggleSpeechRecognition = () => {
    setErrorBanner("");
    const SpeechRec =
      typeof window !== "undefined" &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRec) {
      setErrorBanner(
        "Browser SpeechRecognition is not available here. Type your request below or use Chrome/Edge."
      );
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = language;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    let finalText = "";
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalText += piece + " ";
        } else {
          interim += piece;
        }
      }
      setTranscript((finalText + interim).trim());
    };
    recognition.onerror = (e) => {
      setIsListening(false);
      setErrorBanner(`Microphone speech error: ${e.error}`);
    };
    recognition.onend = () => {
      setIsListening(false);
      const textToSend = finalText.trim() || transcript.trim();
      if (textToSend) {
        submitVoiceTranscript(textToSend);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  // Health actions
  const handleAddMedication = async (e) => {
    e.preventDefault();
    if (!medForm.medicine_name.trim()) return;
    setErrorBanner("");
    const res = await fetch(`${API_BASE}/api/health/medications`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        ...medForm,
        dosage: medForm.dosage.trim() || "Not specified",
      }),
    });
    if (res.ok) {
      setMedForm({
        medicine_name: "",
        dosage: "",
        frequency: "Daily",
        schedule_time: "Morning",
        notes: "",
      });
      await refreshAllData(authToken);
    }
  };

  const handleToggleMedicationTaken = async (med) => {
    await fetch(`${API_BASE}/api/health/medications/${med.id}`, {
      method: "PATCH",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ taken_today: med.taken_today ? 0 : 1 }),
    });
    await refreshAllData(authToken);
  };

  const handleDeleteMedication = async (medId) => {
    await fetch(`${API_BASE}/api/health/medications/${medId}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    await refreshAllData(authToken);
  };

  const handleAddSymptomRecord = async (e) => {
    e.preventDefault();
    if (!symptomForm.complaint.trim() || !symptomForm.symptoms.trim()) return;
    setErrorBanner("");
    const res = await fetch(`${API_BASE}/api/health/records`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        ...symptomForm,
        duration: symptomForm.duration.trim() || "Not specified",
      }),
    });
    if (res.ok) {
      setSymptomForm({
        complaint: "",
        symptoms: "",
        duration: "",
        severity: "Mild",
        additional_info: "",
      });
      await refreshAllData(authToken);
    }
  };

  const handleDeleteHealthRecord = async (recId) => {
    await fetch(`${API_BASE}/api/health/records/${recId}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    await refreshAllData(authToken);
  };

  // Memories actions
  const startAudioRecording = async () => {
    setErrorBanner("");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorBanner("Audio recording is not supported in this browser context.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const recordedFile = new File([blob], `amma-memory-${Date.now()}.webm`, {
          type: "audio/webm",
        });
        setMemFile(recordedFile);
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecordingAudio(true);
    } catch (err) {
      setErrorBanner(`Could not access microphone: ${err.message}`);
    }
  };

  const stopAudioRecording = () => {
    if (mediaRecorderRef.current && isRecordingAudio) {
      mediaRecorderRef.current.stop();
      setIsRecordingAudio(false);
    }
  };

  const handleSaveMemory = async (e) => {
    e.preventDefault();
    if (!memTitle.trim() || !memFile) {
      setErrorBanner("Please provide a title and record or choose an audio file.");
      return;
    }
    setErrorBanner("");
    setUploadingMemory(true);
    try {
      const formData = new FormData();
      formData.append("title", memTitle.trim());
      formData.append("person_or_category", memCategory);
      formData.append("description", memDescription.trim());
      formData.append("audio_file", memFile);

      const res = await fetch(`${API_BASE}/api/memories`, {
        method: "POST",
        headers: authHeaders(),
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Failed to save memory");
      }
      setMemTitle("");
      setMemDescription("");
      setMemFile(null);
      await refreshAllData(authToken);
    } catch (err) {
      setErrorBanner(err.message);
    } finally {
      setUploadingMemory(false);
    }
  };

  const handleDeleteMemory = async (memId) => {
    await fetch(`${API_BASE}/api/memories/${memId}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    if (activeAudioId === memId) setActiveAudioId(null);
    await refreshAllData(authToken);
  };

  // Everyday actions
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return;
    const res = await fetch(`${API_BASE}/api/everyday/items`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(taskForm),
    });
    if (res.ok) {
      setTaskForm({ title: "", due_text: "Today", item_type: "task" });
      await refreshAllData(authToken);
    }
  };

  const handleToggleTask = async (item) => {
    await fetch(`${API_BASE}/api/everyday/items/${item.id}`, {
      method: "PATCH",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ completed: item.completed ? 0 : 1 }),
    });
    await refreshAllData(authToken);
  };

  const handleDeleteTask = async (itemId) => {
    await fetch(`${API_BASE}/api/everyday/items/${itemId}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    await refreshAllData(authToken);
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteForm.content.trim()) return;
    const res = await fetch(`${API_BASE}/api/everyday/notes`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        title: noteForm.title.trim() || noteForm.content.trim().slice(0, 40),
        content: noteForm.content.trim(),
        tag: noteForm.tag.trim() || "General",
      }),
    });
    if (res.ok) {
      setNoteForm({ title: "", content: "", tag: "General" });
      await refreshAllData(authToken);
    }
  };

  const handleDeleteNote = async (noteId) => {
    await fetch(`${API_BASE}/api/everyday/notes/${noteId}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    await refreshAllData(authToken);
  };

  // ---------------- AUTHENTICATED SIGN UP / LOGIN GATE ----------------
  if (!authToken || !currentUser) {
    return (
      <div className="relative min-h-screen bg-[#EBF1EC] text-[#0F291E] flex items-center justify-center px-4 py-10 overflow-hidden">
        <ResponsiveAmbientScreen />

        <div className="relative z-10 w-full max-w-md rounded-3xl bg-white/95 backdrop-blur-xl border border-white p-7 sm:p-8 shadow-[0_24px_60px_-20px_rgba(15,41,30,0.2)] space-y-6 animate-card-rise">
          <div className="text-center space-y-1">
            <h1 className="text-3xl font-extrabold tracking-tight text-[#0F291E]">AMMA</h1>
            <p className="text-xs italic text-[#4E665A]">
              A voice that remembers. A heart that understands.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 rounded-full bg-[#E6EFE9] p-1 border border-[#D4E2D9]">
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setAuthError("");
                loadCaptcha();
              }}
              className={`rounded-full py-2 text-xs font-bold transition ${
                authMode === "login"
                  ? "bg-[#143626] text-white shadow-2xs"
                  : "text-[#3F574B] hover:text-[#0F291E]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("signup");
                setAuthError("");
                loadCaptcha();
              }}
              className={`rounded-full py-2 text-xs font-bold transition ${
                authMode === "signup"
                  ? "bg-[#143626] text-white shadow-2xs"
                  : "text-[#3F574B] hover:text-[#0F291E]"
              }`}
            >
              Sign Up
            </button>
          </div>

          {authError && (
            <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-medium text-red-800">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === "signup" && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#3F574B] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-[#CEDAD2] bg-[#FAFBF9] px-3.5 py-2.5 text-sm text-[#0F291E] focus:outline-none focus:bg-white focus:border-[#1B4332]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#3F574B] mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#CEDAD2] bg-[#FAFBF9] px-3.5 py-2.5 text-sm text-[#0F291E] focus:outline-none focus:bg-white focus:border-[#1B4332]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#3F574B] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-[#CEDAD2] bg-[#FAFBF9] px-3.5 py-2.5 text-sm text-[#0F291E] focus:outline-none focus:bg-white focus:border-[#1B4332]"
              />
            </div>

            <div className="rounded-2xl bg-[#EEF4F0] border border-[#D3E1D8] p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#143626]">
                  Security Captcha
                </span>
                <button
                  type="button"
                  onClick={loadCaptcha}
                  className="text-xs font-semibold text-[#1B4332] hover:underline"
                >
                  Refresh
                </button>
              </div>
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-white border border-[#CEDAD2] px-3.5 py-2 text-sm font-bold tracking-wider text-[#0F291E] select-none">
                  {captchaQuestion || "Loading..."}
                </div>
                <input
                  type="text"
                  required
                  value={captchaAnswer}
                  onChange={(e) => setCaptchaAnswer(e.target.value)}
                  placeholder="Answer"
                  className="flex-1 rounded-xl border border-[#CEDAD2] bg-white px-3 py-2 text-sm font-semibold text-[#0F291E] focus:outline-none focus:border-[#1B4332]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-full bg-[#143626] hover:bg-[#1E4D37] text-white font-semibold text-sm py-3.5 shadow-sm transition disabled:opacity-50"
            >
              {authLoading
                ? "Verifying..."
                : authMode === "signup"
                ? "Create Account & Enter Home"
                : "Sign In & Enter Home"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ---------------- RESPONSIVE DESKTOP + MOBILE WORKSPACE ----------------
  const displayName = (currentUser?.full_name || "Member").trim();
  const completedTasksCount = everydayItems.filter((t) => t.completed).length;

  return (
    <div className="relative min-h-screen bg-[#EBF1EC] text-[#0F291E] overflow-x-hidden">
      <ResponsiveAmbientScreen />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-24 lg:pb-10 space-y-6 animate-card-rise">
        {/* Header: AMMA + Tagline on top, <Name> HOME neatly underneath */}
        <header className="rounded-3xl bg-white/95 backdrop-blur-md border border-[#DCE6DF] p-5 sm:p-6 shadow-[0_14px_36px_-18px_rgba(15,41,30,0.16)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F291E]">
              AMMA
            </h1>
            <p className="text-xs sm:text-sm italic text-[#4E665A]">
              A voice that remembers. A heart that understands.
            </p>
            <div className="pt-1">
              <span className="inline-block rounded-lg bg-[#E6F0EA] border border-[#C2D7C9] px-3 py-1 text-xs sm:text-sm font-bold tracking-wide text-[#143626]">
                {displayName} HOME
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
            <select
              aria-label="Voice Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-xl border border-[#CEDAD2] bg-[#FAFBF9] px-3 py-2 text-xs sm:text-sm font-medium text-[#0F291E] focus:outline-none focus:border-[#1B4332]"
            >
              <option value="en-IN">English (India)</option>
              <option value="te-IN">Telugu (తెలుగు)</option>
            </select>

            <button
              type="button"
              onClick={() => {
                const next = !autoSpeak;
                setAutoSpeak(next);
                if (!next && typeof window !== "undefined" && "speechSynthesis" in window) {
                  window.speechSynthesis.cancel();
                }
              }}
              className={`rounded-xl px-3 py-2 text-xs font-semibold border transition ${
                autoSpeak
                  ? "bg-[#E6F0EA] border-[#B7D0C1] text-[#143626]"
                  : "bg-[#FAFBF9] border-[#D8E2DC] text-[#5C7368]"
              }`}
            >
              Voice: {autoSpeak ? "ON" : "OFF"}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl bg-[#FDF2F2] hover:bg-[#FBE4E4] border border-[#EBC7C7] px-3 py-2 text-xs font-semibold text-[#8B2626] transition"
            >
              Sign Out
            </button>
          </div>
        </header>

        {/* System Status & Safety Strip */}
        {healthStatus && (
          <div className="rounded-2xl bg-white/90 border border-[#DCE6DF] px-4 py-3 text-xs text-[#364F43] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`inline-block w-2 h-2 rounded-full ${
                  healthStatus.features?.gemini_ai_configured ? "bg-[#2D6A4F]" : "bg-[#B7791F]"
                }`}
              />
              <span>
                Signed in as <strong>{currentUser.email}</strong> · AI:{" "}
                <strong>
                  {healthStatus.features?.gemini_ai_configured
                    ? "Gemini Live Active"
                    : "Local Fallback Mode"}
                </strong>{" "}
                · Prototype personal & healthcare-access assistant (not a medical diagnosis).
              </span>
            </div>
            {statusBanner && (
              <span className="rounded-lg bg-[#F7F3E6] border border-[#E3D8B5] px-2.5 py-1 text-[#6E5215] font-medium">
                {statusBanner}
              </span>
            )}
          </div>
        )}

        {errorBanner && (
          <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
            {errorBanner}
          </div>
        )}

        {/* Voice-First Stage — Wide Two-Column on Desktop, Stacked on Mobile */}
        <section className="rounded-3xl bg-white/95 backdrop-blur-md border border-[#DCE6DF] p-5 sm:p-6 shadow-[0_14px_36px_-18px_rgba(15,41,30,0.14)] space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#2D6A4F]">
                <MusicNotesCluster active={isListening || voiceLoading} />
                <span>Voice Companion</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#0F291E]">
                Welcome, {displayName}. Speak naturally to AMMA.
              </h2>
              <p className="text-xs sm:text-sm text-[#4E665A]">
                Try: “Remind me tomorrow at 7 PM to finish my ML assignment”,
                “I have a throat pain since yesterday”, or “I miss my mother”.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start md:self-center">
              <VoiceEqualizer active={isListening || voiceLoading} alertTone={isListening} />

              <div className="relative flex items-center justify-center">
                {isListening && (
                  <span className="animate-ring-ripple absolute inset-0 rounded-2xl bg-[#9B2C2C]/30" />
                )}
                <button
                  type="button"
                  onClick={toggleSpeechRecognition}
                  disabled={voiceLoading}
                  className={`relative z-10 rounded-2xl px-5 sm:px-6 py-3.5 font-semibold text-white shadow-xs transition flex items-center gap-2.5 ${
                    isListening
                      ? "bg-[#9B2C2C] hover:bg-[#822424]"
                      : "bg-[#143626] hover:bg-[#1E4D37]"
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      isListening ? "bg-white animate-ping" : "bg-[#95D5B2]"
                    }`}
                  />
                  <span>{isListening ? "Stop Listening" : "Speak to AMMA"}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#FAFBF9] border border-[#DCE6DF] p-4 focus-within:border-[#1B4332] focus-within:bg-white transition">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#4E665A]">
                  Live Speech / Typed Command
                </label>
                <span className="text-[11px] font-semibold text-[#2D6A4F]">
                  {isListening ? "Listening..." : voiceLoading ? "Understanding..." : "Ready"}
                </span>
              </div>
              <textarea
                rows={2}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Speak using the button or type what you want AMMA to do..."
                className="w-full resize-none rounded-xl border border-[#E2EAE4] bg-white p-2.5 text-sm text-[#0F291E] focus:outline-none focus:border-[#1B4332]"
              />
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#6A8075]">
                  {language === "te-IN" ? "Locale: Telugu (te-IN)" : "Locale: English (en-IN)"}
                </span>
                <button
                  type="button"
                  onClick={() => submitVoiceTranscript(transcript)}
                  disabled={voiceLoading}
                  className="rounded-xl bg-[#143626] hover:bg-[#1E4D37] text-white text-xs font-semibold px-4 py-2 transition disabled:opacity-50"
                >
                  {voiceLoading ? "Processing..." : "Send to AMMA"}
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-[#EFF5F1] border border-[#CFE0D5] p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#143626]">
                    AMMA's Spoken Reply
                  </span>
                  {lastIntentInfo && (
                    <span className="text-[11px] rounded-full bg-white px-2.5 py-0.5 text-[#143626] font-semibold border border-[#C6D8CD]">
                      {lastIntentInfo.intent}
                    </span>
                  )}
                </div>
                <p className="text-sm text-[#0F291E] leading-relaxed min-h-[52px]">
                  {spokenResponse ||
                    `Namaskaram ${displayName}! Ask AMMA to add a medication reminder, summarize symptoms, play a saved family voice, or save a task.`}
                </p>
              </div>
              {spokenResponse && (
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[11px] text-[#4E665A]">
                    {lastIntentInfo?.used_ai ? "Generated by Gemini" : "Local fallback response"}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakText(spokenResponse)}
                    className="rounded-xl bg-white hover:bg-[#F7FAF8] border border-[#B8CEC1] px-3 py-1.5 text-xs font-semibold text-[#143626] transition"
                  >
                    Replay Voice
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Desktop Navigation Bar */}
        <nav className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { id: "overview", label: "Overview", count: "All 3 Modules" },
            {
              id: "health",
              label: "AMMA Health",
              count: `${medications.length} meds · ${healthRecords.length} logs`,
            },
            {
              id: "memories",
              label: "AMMA Memories",
              count: `${memories.length} recordings`,
            },
            {
              id: "everyday",
              label: "AMMA Everyday",
              count: `${everydayItems.length} tasks · ${notes.length} notes`,
            },
          ].map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-2xl p-3.5 text-left border transition ${
                  selected
                    ? "bg-[#143626] text-white border-[#143626] shadow-xs"
                    : "bg-white/95 text-[#0F291E] border-[#DCE6DF] hover:bg-white"
                }`}
              >
                <div className="font-bold text-sm">{tab.label}</div>
                <div className={`text-xs mt-0.5 ${selected ? "text-[#C7DFD0]" : "text-[#5C7368]"}`}>
                  {tab.count}
                </div>
              </button>
            );
          })}
        </nav>

        {/* OVERVIEW TAB — 3-Column Desktop Grid + Quick Summary */}
        {activeTab === "overview" && (
          <div className="space-y-5 animate-card-rise">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-3xl bg-white/95 border border-[#DCE6DF] p-6 shadow-2xs hover:shadow-md transition flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <StethoscopeBadge />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#4E665A]">
                      Module 01
                    </span>
                  </div>
                  <h2 className="font-bold text-lg text-[#0F291E]">AMMA Health</h2>
                  <p className="text-xs sm:text-sm text-[#4E665A] leading-relaxed">
                    Voice medication schedules & structured symptom summaries with clear clinical
                    safety guardrails.
                  </p>
                </div>
                <div className="pt-3 border-t border-[#EBF0EC] flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#2D6A4F]">
                    {medications.length} meds · {healthRecords.length} summaries
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab("health")}
                    className="rounded-xl bg-[#E6F0EA] hover:bg-[#D5E6DC] text-[#143626] text-xs font-semibold px-3 py-1.5 transition"
                  >
                    Open →
                  </button>
                </div>
              </div>

              <div className="rounded-3xl bg-white/95 border border-[#DCE6DF] p-6 shadow-2xs hover:shadow-md transition flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <MotherEmbraceIllustration />
                    <MusicNotesCluster active={false} />
                  </div>
                  <h2 className="font-bold text-lg text-[#0F291E]">AMMA Memories</h2>
                  <p className="text-xs sm:text-sm text-[#4E665A] leading-relaxed">
                    Preserve family voices, personal singing, and comforting recordings you can summon
                    whenever you miss home.
                  </p>
                </div>
                <div className="pt-3 border-t border-[#EBF0EC] flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#2D6A4F]">
                    {memories.length} saved recordings
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab("memories")}
                    className="rounded-xl bg-[#E6F0EA] hover:bg-[#D5E6DC] text-[#143626] text-xs font-semibold px-3 py-1.5 transition"
                  >
                    Open →
                  </button>
                </div>
              </div>

              <div className="rounded-3xl bg-white/95 border border-[#DCE6DF] p-6 shadow-2xs hover:shadow-md transition flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="animate-gentle-bob inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[#E6F0EA] border border-[#C3D8CB] text-[#143626] font-bold text-sm">
                      03
                    </div>
                    <span className="text-xs font-semibold text-[#4E665A]">
                      {completedTasksCount}/{everydayItems.length} done
                    </span>
                  </div>
                  <h2 className="font-bold text-lg text-[#0F291E]">AMMA Everyday</h2>
                  <p className="text-xs sm:text-sm text-[#4E665A] leading-relaxed">
                    Capture reminders, study or work tasks, and spoken notes—and ask AMMA what you
                    saved earlier.
                  </p>
                </div>
                <div className="pt-3 border-t border-[#EBF0EC] flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#2D6A4F]">
                    {everydayItems.length} tasks · {notes.length} notes
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab("everyday")}
                    className="rounded-xl bg-[#E6F0EA] hover:bg-[#D5E6DC] text-[#143626] text-xs font-semibold px-3 py-1.5 transition"
                  >
                    Open →
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* HEALTH TAB */}
        {activeTab === "health" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-card-rise">
            <section className="rounded-3xl bg-white/95 border border-[#DCE6DF] p-5 sm:p-6 shadow-2xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <StethoscopeBadge />
                  <div>
                    <h2 className="text-lg font-bold text-[#0F291E]">Medication Schedule</h2>
                    <p className="text-xs text-[#5C7368]">
                      Dosage is recorded only when explicitly stated.
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#E6F0EA] px-3 py-1 text-xs font-semibold text-[#143626]">
                  {medications.filter((m) => m.taken_today).length}/{medications.length} taken today
                </span>
              </div>

              <form onSubmit={handleAddMedication} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={medForm.medicine_name}
                  onChange={(e) => setMedForm({ ...medForm, medicine_name: e.target.value })}
                  placeholder="Medicine name"
                  className="rounded-xl border border-[#CEDAD2] bg-[#FAFBF9] px-3 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#1B4332]"
                />
                <input
                  type="text"
                  value={medForm.dosage}
                  onChange={(e) => setMedForm({ ...medForm, dosage: e.target.value })}
                  placeholder="Dosage (optional)"
                  className="rounded-xl border border-[#CEDAD2] bg-[#FAFBF9] px-3 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#1B4332]"
                />
                <input
                  type="text"
                  value={medForm.schedule_time}
                  onChange={(e) => setMedForm({ ...medForm, schedule_time: e.target.value })}
                  placeholder="Time (e.g. 8 PM)"
                  className="rounded-xl border border-[#CEDAD2] bg-[#FAFBF9] px-3 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#1B4332]"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#143626] hover:bg-[#1E4D37] text-white text-sm font-semibold px-4 py-2.5 transition"
                >
                  Add Medication
                </button>
              </form>

              <div className="space-y-2.5">
                {medications.length === 0 && (
                  <p className="text-sm text-[#5C7368]">No medications added yet.</p>
                )}
                {medications.map((med) => (
                  <div
                    key={med.id}
                    className="rounded-2xl border border-[#E2EAE4] bg-[#FAFBF9] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-semibold text-[#0F291E]">{med.medicine_name}</div>
                      <div className="text-xs text-[#4E665A] mt-0.5">
                        Time: <strong>{med.schedule_time}</strong> · Frequency:{" "}
                        <strong>{med.frequency}</strong> · Dosage: <strong>{med.dosage}</strong>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleMedicationTaken(med)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                          med.taken_today
                            ? "bg-[#1B4332] text-white"
                            : "bg-white border border-[#C3D8CB] text-[#143626] hover:bg-[#EEF4F0]"
                        }`}
                      >
                        {med.taken_today ? "✓ Taken Today" : "Mark Taken"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMedication(med.id)}
                        className="rounded-xl bg-[#FDF2F2] hover:bg-[#FBE4E4] text-[#8B2626] px-3 py-1.5 text-xs font-semibold transition"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-3xl bg-white/95 border border-[#DCE6DF] p-5 sm:p-6 shadow-2xs space-y-4">
              <div className="flex items-center gap-3">
                <StethoscopeBadge />
                <h2 className="text-lg font-bold text-[#0F291E]">
                  Health Concerns & Doctor Summaries
                </h2>
              </div>
              <form onSubmit={handleAddSymptomRecord} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={symptomForm.complaint}
                  onChange={(e) => setSymptomForm({ ...symptomForm, complaint: e.target.value })}
                  placeholder="Main concern (e.g. Throat pain)"
                  className="rounded-xl border border-[#CEDAD2] bg-[#FAFBF9] px-3 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#1B4332]"
                />
                <input
                  type="text"
                  value={symptomForm.duration}
                  onChange={(e) => setSymptomForm({ ...symptomForm, duration: e.target.value })}
                  placeholder="Duration (e.g. Since yesterday)"
                  className="rounded-xl border border-[#CEDAD2] bg-[#FAFBF9] px-3 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#1B4332]"
                />
                <input
                  type="text"
                  value={symptomForm.symptoms}
                  onChange={(e) => setSymptomForm({ ...symptomForm, symptoms: e.target.value })}
                  placeholder="Symptoms & details"
                  className="rounded-xl border border-[#CEDAD2] bg-[#FAFBF9] px-3 py-2.5 text-sm sm:col-span-2 focus:outline-none focus:bg-white focus:border-[#1B4332]"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#143626] hover:bg-[#1E4D37] text-white text-sm font-semibold px-4 py-2.5 sm:w-fit transition"
                >
                  Save Health Summary
                </button>
              </form>

              <div className="space-y-3">
                {healthRecords.length === 0 && (
                  <p className="text-sm text-[#5C7368]">No health summaries recorded yet.</p>
                )}
                {healthRecords.map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded-2xl border border-[#DCE6DF] bg-[#F7FAF8] p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-[#0F291E]">{rec.complaint}</h3>
                        <p className="text-xs text-[#4E665A]">
                          Duration: {rec.duration} · Severity: {rec.severity}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteHealthRecord(rec.id)}
                        className="rounded-xl bg-[#FDF2F2] hover:bg-[#FBE4E4] text-[#8B2626] px-3 py-1 text-xs font-semibold transition"
                      >
                        Delete
                      </button>
                    </div>
                    <p className="text-sm text-[#1E352A]">
                      <strong>Symptoms:</strong> {rec.symptoms}
                    </p>
                    <p className="text-xs text-[#1B4332]">
                      <strong>General Guidance:</strong> {rec.general_guidance}
                    </p>
                    <p className="text-xs text-[#744210]">
                      <strong>Warning Signs:</strong> {rec.warning_signs}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* MEMORIES TAB */}
        {activeTab === "memories" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-card-rise">
            <section className="lg:col-span-5 rounded-3xl bg-white/95 border border-[#DCE6DF] p-5 sm:p-6 shadow-2xs space-y-4 h-fit">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <MotherEmbraceIllustration />
                  <div>
                    <h2 className="text-lg font-bold text-[#0F291E]">Save Voice Memory</h2>
                    <p className="text-xs text-[#5C7368]">
                      Family voices, songs, or comfort notes.
                    </p>
                  </div>
                </div>
                <MusicNotesCluster active={isRecordingAudio} />
              </div>

              <form onSubmit={handleSaveMemory} className="space-y-3">
                <input
                  type="text"
                  value={memTitle}
                  onChange={(e) => setMemTitle(e.target.value)}
                  placeholder="Memory title (e.g. Amma Morning Call)"
                  className="w-full rounded-xl border border-[#CEDAD2] bg-[#FAFBF9] px-3 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#1B4332]"
                />
                <select
                  value={memCategory}
                  onChange={(e) => setMemCategory(e.target.value)}
                  className="w-full rounded-xl border border-[#CEDAD2] bg-white px-3 py-2.5 text-sm focus:outline-none focus:border-[#1B4332]"
                >
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={memDescription}
                  onChange={(e) => setMemDescription(e.target.value)}
                  placeholder="Optional note or context"
                  className="w-full rounded-xl border border-[#CEDAD2] bg-[#FAFBF9] px-3 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#1B4332]"
                />

                <div className="flex flex-wrap items-center gap-2.5">
                  {!isRecordingAudio ? (
                    <button
                      type="button"
                      onClick={startAudioRecording}
                      className="rounded-xl bg-[#E6F0EA] hover:bg-[#D5E6DC] text-[#143626] border border-[#B8CEC1] px-4 py-2 text-xs font-semibold transition"
                    >
                      ● Record Mic Audio
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopAudioRecording}
                      className="rounded-xl bg-[#9B2C2C] text-white px-4 py-2 text-xs font-semibold animate-pulse"
                    >
                      ■ Stop Recording
                    </button>
                  )}

                  <label className="rounded-xl border border-[#CEDAD2] hover:bg-[#F2F6F3] px-3.5 py-2 text-xs font-medium text-[#3F574B] bg-[#FAFBF9] cursor-pointer transition">
                    Upload Audio File
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={(e) => setMemFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>

                  {memFile && (
                    <span className="rounded-full bg-[#E6F0EA] px-3 py-1 text-xs font-semibold text-[#143626]">
                      {memFile.name}
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={uploadingMemory}
                  className="w-full rounded-xl bg-[#143626] hover:bg-[#1E4D37] text-white text-sm font-semibold px-5 py-2.5 transition disabled:opacity-50"
                >
                  {uploadingMemory ? "Saving Memory..." : "Save Voice Memory"}
                </button>
              </form>
            </section>

            <section className="lg:col-span-7 rounded-3xl bg-white/95 border border-[#DCE6DF] p-5 sm:p-6 shadow-2xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-[#0F291E]">Saved Memories</h2>
                  <MusicNotesCluster active={activeAudioId != null} />
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={memorySearch}
                    onChange={(e) => {
                      const val = e.target.value;
                      setMemorySearch(val);
                      refreshAllData(authToken, val, memoryCategoryFilter, noteSearch);
                    }}
                    placeholder="Search memories..."
                    className="rounded-xl border border-[#CEDAD2] bg-[#FAFBF9] px-3 py-1.5 text-xs focus:outline-none focus:bg-white focus:border-[#1B4332]"
                  />
                  <select
                    value={memoryCategoryFilter}
                    onChange={(e) => {
                      const val = e.target.value;
                      setMemoryCategoryFilter(val);
                      refreshAllData(authToken, memorySearch, val, noteSearch);
                    }}
                    className="rounded-xl border border-[#CEDAD2] bg-white px-3 py-1.5 text-xs"
                  >
                    <option value="All">All Categories</option>
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                {memories.length === 0 && (
                  <p className="text-sm text-[#5C7368]">No saved voice memories match yet.</p>
                )}
                {memories.map((mem) => (
                  <div
                    key={mem.id}
                    className={`rounded-2xl border p-4 space-y-2.5 transition ${
                      activeAudioId === mem.id
                        ? "border-[#1B4332] bg-[#EFF6F2]"
                        : "border-[#E2EAE4] bg-[#FAFBF9]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block rounded-full bg-[#E6F0EA] text-[#143626] text-[11px] font-semibold px-2.5 py-0.5 mr-2">
                          {mem.person_or_category}
                        </span>
                        <span className="font-bold text-[#0F291E]">{mem.title}</span>
                        {mem.description && (
                          <p className="text-xs text-[#4E665A] mt-1">{mem.description}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteMemory(mem.id)}
                        className="rounded-xl bg-[#FDF2F2] hover:bg-[#FBE4E4] text-[#8B2626] px-3 py-1 text-xs font-semibold transition"
                      >
                        Delete
                      </button>
                    </div>
                    <audio
                      ref={(el) => {
                        if (el) audioRefs.current[mem.id] = el;
                        else delete audioRefs.current[mem.id];
                      }}
                      controls
                      onPlay={() => setActiveAudioId(mem.id)}
                      src={`${API_BASE}/api/memories/${mem.id}/audio?token=${encodeURIComponent(
                        authToken
                      )}`}
                      className="w-full h-10"
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* EVERYDAY TAB */}
        {activeTab === "everyday" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-card-rise">
            <section className="rounded-3xl bg-white/95 border border-[#DCE6DF] p-5 sm:p-6 shadow-2xs space-y-4">
              <h2 className="text-lg font-bold text-[#0F291E]">Reminders & Tasks</h2>
              <form onSubmit={handleAddTask} className="space-y-2.5">
                <input
                  type="text"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  placeholder="Task or reminder (e.g. Finish ML assignment)"
                  className="w-full rounded-xl border border-[#CEDAD2] bg-[#FAFBF9] px-3 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#1B4332]"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={taskForm.due_text}
                    onChange={(e) => setTaskForm({ ...taskForm, due_text: e.target.value })}
                    placeholder="When (e.g. Tomorrow at 7 PM)"
                    className="flex-1 rounded-xl border border-[#CEDAD2] bg-[#FAFBF9] px-3 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#1B4332]"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#143626] hover:bg-[#1E4D37] text-white text-sm font-semibold px-4 py-2.5 transition"
                  >
                    Add
                  </button>
                </div>
              </form>

              <div className="space-y-2">
                {everydayItems.length === 0 && (
                  <p className="text-sm text-[#5C7368]">No tasks or reminders yet.</p>
                )}
                {everydayItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[#E2EAE4] bg-[#FAFBF9] p-3.5 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={Boolean(item.completed)}
                        onChange={() => handleToggleTask(item)}
                        className="h-4 w-4 accent-[#1B4332] rounded cursor-pointer"
                      />
                      <div>
                        <div
                          className={`text-sm font-medium ${
                            item.completed ? "line-through text-[#7A8F84]" : "text-[#0F291E]"
                          }`}
                        >
                          {item.title}
                        </div>
                        <div className="text-xs text-[#4E665A]">{item.due_text}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteTask(item.id)}
                      className="rounded-lg bg-[#FDF2F2] hover:bg-[#FBE4E4] text-[#8B2626] px-2.5 py-1 text-xs font-semibold transition"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-3xl bg-white/95 border border-[#DCE6DF] p-5 sm:p-6 shadow-2xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#0F291E]">Personal Notes</h2>
                <input
                  type="text"
                  value={noteSearch}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNoteSearch(val);
                    refreshAllData(authToken, memorySearch, memoryCategoryFilter, val);
                  }}
                  placeholder="Search notes..."
                  className="rounded-xl border border-[#CEDAD2] bg-[#FAFBF9] px-2.5 py-1.5 text-xs focus:outline-none focus:bg-white focus:border-[#1B4332]"
                />
              </div>

              <form onSubmit={handleAddNote} className="space-y-2.5">
                <input
                  type="text"
                  value={noteForm.title}
                  onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
                  placeholder="Note title (optional)"
                  className="w-full rounded-xl border border-[#CEDAD2] bg-[#FAFBF9] px-3 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#1B4332]"
                />
                <textarea
                  rows={2}
                  value={noteForm.content}
                  onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })}
                  placeholder="Write or speak a note to remember..."
                  className="w-full rounded-xl border border-[#CEDAD2] bg-[#FAFBF9] px-3 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-[#1B4332]"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#1B4332] hover:bg-[#143626] text-white text-sm font-semibold px-4 py-2.5 transition"
                >
                  Save Note
                </button>
              </form>

              <div className="space-y-2">
                {notes.length === 0 && (
                  <p className="text-sm text-[#5C7368]">No saved notes yet.</p>
                )}
                {notes.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-2xl border border-[#E2EAE4] bg-[#FAFBF9] p-3.5 flex items-start justify-between gap-2"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#0F291E]">{n.title}</div>
                      <p className="text-xs text-[#3F574B] mt-0.5">{n.content}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteNote(n.id)}
                      className="rounded-lg bg-[#FDF2F2] hover:bg-[#FBE4E4] text-[#8B2626] px-2.5 py-1 text-xs font-semibold shrink-0 transition"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* Mobile-Only Bottom Pill Dock (< lg) */}
        <nav className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-1.5rem)] max-w-md rounded-full bg-[#143626] text-white p-1.5 shadow-xl grid grid-cols-4 gap-1">
          {[
            { id: "overview", label: "Home" },
            { id: "health", label: "Health" },
            { id: "memories", label: "Memories" },
            { id: "everyday", label: "Everyday" },
          ].map((nav) => {
            const active = activeTab === nav.id;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => setActiveTab(nav.id)}
                className={`rounded-full py-2 text-xs font-bold transition ${
                  active ? "bg-white text-[#143626] shadow-2xs" : "text-[#D4E6DB] hover:text-white"
                }`}
              >
                {nav.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}