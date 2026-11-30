import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  AudioLines,
  Bell,
  BookOpen,
  ChevronRight,
  CircleAlert,
  Clock3,
  Heart,
  House,
  Languages,
  LogOut,
  Mic,
  MicOff,
  Music2,
  Plus,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AmmaSafety, type SafetyCommand } from "@/components/amma-safety";
import {
  AmmaApiError,
  ammaApi,
  type AmmaUser,
  type EverydayItem,
  type EverydayNote,
  type HealthRecord,
  type Medication,
  type MemoryItem,
  type ReminderPayload,
  type WorkspaceQuery,
} from "@/lib/amma-api";
import { isSafetyCommand } from "@/lib/amma-safety";

type Language = "en-IN" | "te-IN";
type TabId = "home" | "health" | "memories" | "everyday" | "safety";
type MemoryCategory = "Mother" | "Father" | "Family" | "Singing" | "Motivation" | "General";

const TOKEN_STORAGE_KEY = "amma_auth_token";
const USER_STORAGE_KEY = "amma_auth_user";
const LANGUAGE_STORAGE_KEY = "amma_ui_language";
const MEMORY_CATEGORIES: MemoryCategory[] = [
  "Mother",
  "Father",
  "Family",
  "Singing",
  "Motivation",
  "General",
];

const copy = {
  "en-IN": {
    tagline: "A voice that remembers. A heart that understands.",
    authEyebrow: "A little closer to home",
    authTitle: "Welcome home.",
    authBody: "Your familiar voice, your everyday life, held in one gentle place.",
    signIn: "Sign in",
    signUp: "Create account",
    fullName: "Full name",
    email: "Email address",
    password: "Password",
    captcha: "Security check",
    captchaAnswer: "Your answer",
    refresh: "New question",
    enterHome: "Enter your home",
    createHome: "Create your home",
    verifying: "Checking…",
    home: "Home",
    health: "AMMA Health",
    memories: "AMMA Memories",
    everyday: "AMMA Everyday",
    safety: "AMMA Safety",
    signOut: "Sign out",
    voiceCompanion: "Voice companion",
    voiceTitle: "Tell AMMA what you need.",
    voicePrompt: "I'm listening when you are.",
    speak: "Speak to AMMA",
    stopListening: "Stop listening",
    listening: "Listening",
    thinking: "Thinking",
    ready: "Ready",
    typedPrompt: "Say it or type it here…",
    sendToAmma: "Send to AMMA",
    spokenReply: "AMMA says",
    replay: "Play reply",
    voiceOn: "Voice replies on",
    voiceOff: "Voice replies off",
    voiceUnsupported:
      "Speech recognition is not available in this browser. You can type your message instead.",
    voiceExample: "“Remind me to call home this evening”",
    homeTitle: "{name} HOME",
    homeSubtitle: "A softer place for your day.",
    overview: "Your day, at a glance",
    openModule: "Open",
    medicines: "Medicines",
    takenToday: "taken today",
    savedVoices: "saved voices",
    tasksDone: "tasks done",
    notes: "notes",
    prototypeNote: "Prototype guidance only — AMMA is not a doctor and this is not a diagnosis.",
    healthTitle: "Care, in the little things.",
    medicationSchedule: "Medication schedule",
    medicineName: "Medicine name",
    dosage: "Dosage",
    frequency: "Frequency",
    time: "Time of day",
    medicationNotes: "Notes (optional)",
    addMedication: "Add medicine",
    noMedications: "No medicines here yet.",
    markTaken: "Mark as taken",
    markNotTaken: "Mark as not taken",
    taken: "Taken today",
    notTaken: "Not taken yet",
    symptomLogger: "Symptom journal",
    mainConcern: "Main concern",
    symptoms: "Symptoms and details",
    duration: "How long?",
    severity: "How does it feel?",
    additionalInfo: "Anything else to share?",
    mild: "Mild",
    moderate: "Moderate",
    severe: "Severe",
    saveHealthRecord: "Save symptom note",
    recentHealthNotes: "Recent notes",
    noHealthRecords: "No symptom notes yet.",
    generalGuidance: "General guidance",
    warningSigns: "Warning signs",
    nextStep: "A next step",
    memoriesTitle: "Keep the voices you love.",
    recordMemory: "Save a voice memory",
    memoryName: "Memory title",
    category: "Category",
    description: "A little context (optional)",
    record: "Record a voice",
    stopRecording: "Finish recording",
    uploadAudio: "Choose audio file",
    saveMemory: "Save memory",
    savedMemories: "Saved voices",
    searchMemories: "Search voices…",
    allCategories: "All voices",
    noMemories: "No voices match this view.",
    recording: "Recording in progress",
    chosenFile: "Ready to save",
    everydayTitle: "Make room for what matters.",
    remindersTasks: "Reminders and tasks",
    taskName: "What needs doing?",
    dueText: "When? (for example, this evening)",
    task: "Task",
    reminder: "Reminder",
    addItem: "Add to my day",
    noTasks: "Nothing on your list yet.",
    personalNotes: "Personal notes",
    noteTitle: "Note title (optional)",
    noteContent: "Write a note to remember…",
    noteTag: "Tag",
    saveNote: "Save note",
    searchNotes: "Search notes…",
    noNotes: "No notes match this search.",
    delete: "Delete",
    loading: "Opening your home…",
    errorTitle: "Something needs attention",
    emptyTitle: "Your space is ready.",
    emptyText: "As you save things with AMMA, they’ll find their place here.",
    support: "Here with you, every day",
    authError: "We couldn't complete that. Please try again.",
    language: "Language",
    categoryMother: "Mother",
    categoryFather: "Father",
    categoryFamily: "Family",
    categorySinging: "Singing",
    categoryMotivation: "Motivation",
    categoryGeneral: "General",
    todaysRhythm: "Today’s rhythm",
    openHealth: "Go to Health",
    openMemories: "Go to Memories",
    openEveryday: "Go to Everyday",
    medicalFallback:
      "Rest, stay hydrated, and monitor how you feel. This is general guidance, not a diagnosis.",
    warningFallback:
      "Seek prompt medical attention for trouble breathing, chest discomfort, confusion, severe pain, or a high or worsening fever.",
    replayMemory: "Play this memory",
    noAudio: "Choose or record an audio file first.",
    playbackBlocked: "Audio is ready. Tap play on the recording if playback does not start.",
    recordingUnsupported: "Microphone recording is not available in this browser.",
  },
  "te-IN": {
    tagline: "గుర్తుండే స్వరం. అర్థం చేసుకునే హృదయం.",
    authEyebrow: "ఇంటికి మరింత దగ్గరగా",
    authTitle: "ఇంటికి స్వాగతం.",
    authBody: "మీకు పరిచయమైన స్వరం, మీ రోజువారీ జీవితం — ఒక ఆప్యాయమైన చోట.",
    signIn: "ప్రవేశించండి",
    signUp: "ఖాతా సృష్టించండి",
    fullName: "పూర్తి పేరు",
    email: "ఇమెయిల్ చిరునామా",
    password: "పాస్‌వర్డ్",
    captcha: "భద్రతా తనిఖీ",
    captchaAnswer: "మీ సమాధానం",
    refresh: "కొత్త ప్రశ్న",
    enterHome: "మీ ఇంటికి వెళ్లండి",
    createHome: "మీ ఇంటిని సృష్టించండి",
    verifying: "తనిఖీ చేస్తున్నాం…",
    home: "హోమ్",
    health: "AMMA ఆరోగ్యం",
    memories: "AMMA జ్ఞాపకాలు",
    everyday: "AMMA రోజువారీ",
    safety: "AMMA భద్రత",
    signOut: "నిష్క్రమించండి",
    voiceCompanion: "స్వర సహచరి",
    voiceTitle: "మీకు కావలసినది అమ్మకు చెప్పండి.",
    voicePrompt: "మీరు మాట్లాడినప్పుడు నేను వింటాను.",
    speak: "అమ్మతో మాట్లాడండి",
    stopListening: "వినడం ఆపండి",
    listening: "వింటున్నాను",
    thinking: "ఆలోచిస్తున్నాను",
    ready: "సిద్ధంగా ఉంది",
    typedPrompt: "చెప్పండి లేదా ఇక్కడ రాయండి…",
    sendToAmma: "అమ్మకు పంపండి",
    spokenReply: "అమ్మ చెబుతోంది",
    replay: "సమాధానం వినండి",
    voiceOn: "మాట్లాడే సమాధానాలు ఆన్",
    voiceOff: "మాట్లాడే సమాధానాలు ఆఫ్",
    voiceUnsupported: "ఈ బ్రౌజర్‌లో మాట గుర్తింపు అందుబాటులో లేదు. మీ సందేశాన్ని ఇక్కడ రాయవచ్చు.",
    voiceExample: "“ఈ సాయంత్రం ఇంటికి ఫోన్ చేయాలని గుర్తు చేయి”",
    homeTitle: "{name} ఇల్లు",
    homeSubtitle: "మీ రోజుకు ఒక ఆప్యాయమైన చోటు.",
    overview: "ఈ రోజు ఒక చూపులో",
    openModule: "తెరవండి",
    medicines: "మందులు",
    takenToday: "ఈ రోజు తీసుకున్నారు",
    savedVoices: "దాచిన స్వరాలు",
    tasksDone: "పూర్తైన పనులు",
    notes: "గమనికలు",
    prototypeNote: "ప్రాథమిక మార్గదర్శకం మాత్రమే — AMMA వైద్యురాలు కాదు; ఇది వైద్య నిర్ధారణ కాదు.",
    healthTitle: "చిన్న విషయాల్లోనూ శ్రద్ధ.",
    medicationSchedule: "మందుల సమయం",
    medicineName: "మందు పేరు",
    dosage: "మోతాదు",
    frequency: "ఎంత తరచుగా?",
    time: "ఏ సమయంలో?",
    medicationNotes: "గమనికలు (ఐచ్ఛికం)",
    addMedication: "మందు చేర్చండి",
    noMedications: "ఇంకా మందులు లేవు.",
    markTaken: "తీసుకున్నట్టు గుర్తించండి",
    markNotTaken: "తీసుకోలేదని గుర్తించండి",
    taken: "ఈ రోజు తీసుకున్నారు",
    notTaken: "ఇంకా తీసుకోలేదు",
    symptomLogger: "లక్షణాల డైరీ",
    mainConcern: "ప్రధాన ఇబ్బంది",
    symptoms: "లక్షణాలు మరియు వివరాలు",
    duration: "ఎంతకాలంగా?",
    severity: "ఎలా అనిపిస్తోంది?",
    additionalInfo: "ఇంకేమైనా చెప్పాలనుకుంటున్నారా?",
    mild: "తక్కువ",
    moderate: "మధ్యస్థం",
    severe: "తీవ్రం",
    saveHealthRecord: "లక్షణ గమనికను భద్రపరచండి",
    recentHealthNotes: "ఇటీవలి గమనికలు",
    noHealthRecords: "ఇంకా లక్షణాల గమనికలు లేవు.",
    generalGuidance: "సాధారణ సూచనలు",
    warningSigns: "హెచ్చరిక సంకేతాలు",
    nextStep: "తదుపరి అడుగు",
    memoriesTitle: "మీకు ఇష్టమైన స్వరాలను దాచుకోండి.",
    recordMemory: "స్వర జ్ఞాపకాన్ని దాచండి",
    memoryName: "జ్ఞాపకానికి పేరు",
    category: "వర్గం",
    description: "కొద్దిగా వివరాలు (ఐచ్ఛికం)",
    record: "స్వరాన్ని రికార్డ్ చేయండి",
    stopRecording: "రికార్డింగ్ ముగించండి",
    uploadAudio: "ఆడియో ఫైల్ ఎంచుకోండి",
    saveMemory: "జ్ఞాపకాన్ని దాచండి",
    savedMemories: "దాచిన స్వరాలు",
    searchMemories: "స్వరాల కోసం వెతకండి…",
    allCategories: "అన్ని స్వరాలు",
    noMemories: "ఈ వర్గంలో స్వరాలు లేవు.",
    recording: "రికార్డింగ్ జరుగుతోంది",
    chosenFile: "భద్రపరచడానికి సిద్ధం",
    everydayTitle: "ముఖ్యమైన వాటికి చోటివ్వండి.",
    remindersTasks: "గుర్తుచూపులు మరియు పనులు",
    taskName: "ఏ పని చేయాలి?",
    dueText: "ఎప్పుడు? (ఉదా. ఈ సాయంత్రం)",
    task: "పని",
    reminder: "గుర్తుచూపు",
    addItem: "నా రోజులో చేర్చండి",
    noTasks: "మీ జాబితాలో ఇంకా ఏమీ లేదు.",
    personalNotes: "వ్యక్తిగత గమనికలు",
    noteTitle: "గమనిక శీర్షిక (ఐచ్ఛికం)",
    noteContent: "గుర్తుంచుకోవాల్సిన విషయం రాయండి…",
    noteTag: "ట్యాగ్",
    saveNote: "గమనికను దాచండి",
    searchNotes: "గమనికల కోసం వెతకండి…",
    noNotes: "ఈ వెతుకులాటలో గమనికలు లేవు.",
    delete: "తొలగించండి",
    loading: "మీ ఇంటిని తెరుస్తున్నాం…",
    errorTitle: "ఒక విషయం గమనించాలి",
    emptyTitle: "మీ స్థలం సిద్ధంగా ఉంది.",
    emptyText: "అమ్మతో దాచిన విషయాలు ఇక్కడ తమ స్థానాన్ని కనుగొంటాయి.",
    support: "ప్రతి రోజూ మీతోనే",
    authError: "దాన్ని పూర్తి చేయలేకపోయాం. దయచేసి మళ్లీ ప్రయత్నించండి.",
    language: "భాష",
    categoryMother: "అమ్మ",
    categoryFather: "నాన్న",
    categoryFamily: "కుటుంబం",
    categorySinging: "పాటలు",
    categoryMotivation: "ప్రేరణ",
    categoryGeneral: "సాధారణం",
    todaysRhythm: "ఈ రోజు క్రమం",
    openHealth: "ఆరోగ్యానికి వెళ్లండి",
    openMemories: "జ్ఞాపకాలకు వెళ్లండి",
    openEveryday: "రోజువారీకి వెళ్లండి",
    medicalFallback:
      "విశ్రాంతి తీసుకోండి, నీరు తాగండి, మీ పరిస్థితిని గమనించండి. ఇది సాధారణ సూచన మాత్రమే; నిర్ధారణ కాదు.",
    warningFallback:
      "శ్వాస తీసుకోవడంలో ఇబ్బంది, ఛాతి అసౌకర్యం, గందరగోళం, తీవ్రమైన నొప్పి లేదా అధికంగా పెరుగుతున్న జ్వరం ఉంటే వెంటనే వైద్య సహాయం పొందండి.",
    replayMemory: "ఈ జ్ఞాపకాన్ని వినండి",
    noAudio: "ముందుగా ఆడియోను ఎంచుకోండి లేదా రికార్డ్ చేయండి.",
    playbackBlocked: "ఆడియో సిద్ధంగా ఉంది. వినిపించకపోతే రికార్డింగ్‌లో ప్లే నొక్కండి.",
    recordingUnsupported: "ఈ బ్రౌజర్‌లో మైక్రోఫోన్ రికార్డింగ్ అందుబాటులో లేదు.",
  },
} as const;

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0?: { transcript: string };
  }>;
}

interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
}

const initialMedication = {
  medicine_name: "",
  dosage: "",
  frequency: "Daily",
  schedule_time: "Morning",
  notes: "",
};

const initialHealthRecord = {
  complaint: "",
  symptoms: "",
  duration: "",
  severity: "Mild",
  additional_info: "",
};

const initialReminder: ReminderPayload = {
  title: "",
  due_text: "Today",
  item_type: "task",
};

const initialNote = { title: "", content: "", tag: "General" };

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AMMA — Your voice, close to home" },
      {
        name: "description",
        content:
          "A warm, voice-first personal companion for health notes, family memories, reminders, and everyday moments in English and Telugu.",
      },
      { property: "og:title", content: "AMMA — Your voice, close to home" },
      {
        property: "og:description",
        content:
          "A voice that remembers. A heart that understands. Your personal AMMA home in English and Telugu.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function VoiceWave({ active }: { active: boolean }) {
  return (
    <div className="amma-wave" data-active={active} aria-hidden="true">
      {Array.from({ length: 7 }, (_, index) => (
        <span key={index} />
      ))}
    </div>
  );
}

function LanguageToggle({
  language,
  onChange,
  compact = false,
}: {
  language: Language;
  onChange: (next: Language) => void;
  compact?: boolean;
}) {
  return (
    <div
      aria-label={language === "te-IN" ? "భాష" : "Language"}
      className={`inline-flex items-center gap-0.5 rounded-md border border-border bg-secondary p-1 ${compact ? "" : "min-w-fit"}`}
      role="group"
    >
      <Button
        type="button"
        variant={language === "en-IN" ? "default" : "ghost"}
        size="sm"
        aria-pressed={language === "en-IN"}
        onClick={() => onChange("en-IN")}
        className="h-8 px-2.5 text-xs"
      >
        EN
      </Button>
      <Button
        type="button"
        variant={language === "te-IN" ? "default" : "ghost"}
        size="sm"
        aria-pressed={language === "te-IN"}
        onClick={() => onChange("te-IN")}
        className="h-8 px-2.5 text-xs"
      >
        తెలుగు
      </Button>
    </div>
  );
}

function Index() {
  const [language, setLanguage] = useState<Language>("en-IN");
  const [isHydrated, setIsHydrated] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [authToken, setAuthToken] = useState("");
  const [currentUser, setCurrentUser] = useState<AmmaUser | null>(null);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captchaQuestion, setCaptchaQuestion] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [safetyCommand, setSafetyCommand] = useState<SafetyCommand | null>(null);
  const [isLoadingWorkspace, setIsLoadingWorkspace] = useState(false);
  const [errorBanner, setErrorBanner] = useState("");
  const [statusBanner, setStatusBanner] = useState("");

  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [spokenResponse, setSpokenResponse] = useState("");
  const [lastIntent, setLastIntent] = useState("");
  const [autoSpeak, setAutoSpeak] = useState(true);

  const [medications, setMedications] = useState<Medication[]>([]);
  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>([]);
  const [medicationForm, setMedicationForm] = useState(initialMedication);
  const [healthForm, setHealthForm] = useState(initialHealthRecord);

  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [memorySearch, setMemorySearch] = useState("");
  const [memoryCategoryFilter, setMemoryCategoryFilter] = useState("All");
  const [memoryTitle, setMemoryTitle] = useState("");
  const [memoryCategory, setMemoryCategory] = useState<MemoryCategory>("Mother");
  const [memoryDescription, setMemoryDescription] = useState("");
  const [memoryFile, setMemoryFile] = useState<File | null>(null);
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [isSavingMemory, setIsSavingMemory] = useState(false);
  const [activeAudioId, setActiveAudioId] = useState<number | null>(null);
  const [pendingAutoPlayId, setPendingAutoPlayId] = useState<number | null>(null);

  const [everydayItems, setEverydayItems] = useState<EverydayItem[]>([]);
  const [notes, setNotes] = useState<EverydayNote[]>([]);
  const [noteSearch, setNoteSearch] = useState("");
  const [reminderForm, setReminderForm] = useState<ReminderPayload>(initialReminder);
  const [noteForm, setNoteForm] = useState(initialNote);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRefs = useRef<Record<number, HTMLAudioElement | null>>({});
  const t = copy[language];

  const loadCaptcha = useCallback(async () => {
    try {
      const challenge = await ammaApi.getCaptcha();
      setCaptchaQuestion(challenge.question || "");
      setCaptchaToken(challenge.captcha_token || "");
      setCaptchaAnswer("");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : t.authError);
    }
  }, [t.authError]);

  const handleLogout = useCallback(
    (reloadCaptcha = true) => {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      setAuthToken("");
      setCurrentUser(null);
      setSpokenResponse("");
      setLastIntent("");
      setTranscript("");
      setPendingAutoPlayId(null);
      setIsCheckingSession(false);
      if (reloadCaptcha) void loadCaptcha();
    },
    [loadCaptcha],
  );

  const reportApiError = useCallback(
    (error: unknown) => {
      if (error instanceof AmmaApiError && error.status === 401) {
        handleLogout();
        setErrorBanner(error.message);
        return;
      }
      setErrorBanner(error instanceof Error ? error.message : t.authError);
    },
    [handleLogout, t.authError],
  );

  const refreshAllData = useCallback(
    async (token: string, query: WorkspaceQuery) => {
      setIsLoadingWorkspace(true);
      try {
        const workspace = await ammaApi.loadWorkspace(token, query);
        setCurrentUser(workspace.user);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(workspace.user));
        setMedications(workspace.medications);
        setHealthRecords(workspace.records);
        setMemories(workspace.memories);
        setEverydayItems(workspace.items);
        setNotes(workspace.notes);
        setErrorBanner("");
      } catch (error) {
        reportApiError(error);
      } finally {
        setIsLoadingWorkspace(false);
        setIsCheckingSession(false);
      }
    },
    [reportApiError],
  );

  useEffect(() => {
    const storedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (storedLanguage === "te-IN") setLanguage("te-IN");

    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY) || "";
    const storedUser = localStorage.getItem(USER_STORAGE_KEY);
    if (storedToken) setAuthToken(storedToken);
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser) as AmmaUser);
      } catch {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    }
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    document.documentElement.lang = language === "te-IN" ? "te" : "en";
  }, [isHydrated, language]);

  useEffect(() => {
    if (!isHydrated) return;
    if (!authToken) {
      setIsCheckingSession(false);
      void loadCaptcha();
      return;
    }
    setIsCheckingSession(true);
    void refreshAllData(authToken, {
      memoryQuery: "",
      memoryCategory: "All",
      noteQuery: "",
    });
  }, [authToken, isHydrated, loadCaptcha, refreshAllData]);

  useEffect(() => {
    if (!authToken || !isHydrated) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void ammaApi
        .getMemories(authToken, memorySearch, memoryCategoryFilter)
        .then((result) => {
          if (!cancelled) setMemories(result.memories ?? []);
        })
        .catch((error: unknown) => {
          if (!cancelled) reportApiError(error);
        });
    }, 220);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [authToken, isHydrated, memoryCategoryFilter, memorySearch, reportApiError]);

  useEffect(() => {
    if (!authToken || !isHydrated) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void ammaApi
        .getNotes(authToken, noteSearch)
        .then((result) => {
          if (!cancelled) setNotes(result.notes ?? []);
        })
        .catch((error: unknown) => {
          if (!cancelled) reportApiError(error);
        });
    }, 220);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [authToken, isHydrated, noteSearch, reportApiError]);

  useEffect(() => {
    if (pendingAutoPlayId === null) return;
    const timer = window.setTimeout(() => {
      const audio = audioRefs.current[pendingAutoPlayId];
      if (!audio) return;
      audio.preload = "metadata";
      audio.load();
      audio.currentTime = 0;
      void audio.play().catch(() => {
        setStatusBanner(t.playbackBlocked);
      });
      setPendingAutoPlayId(null);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [activeTab, memories, pendingAutoPlayId, t.playbackBlocked]);

  useEffect(
    () => () => {
      try {
        recognitionRef.current?.stop();
        if (mediaRecorderRef.current?.state === "recording") mediaRecorderRef.current.stop();
        audioStreamRef.current?.getTracks().forEach((track) => track.stop());
        if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      } catch {
        // The browser may already have stopped a device during unmount.
      }
    },
    [],
  );

  const handleLanguageChange = (next: Language) => {
    setLanguage(next);
    setReminderForm((previous) => ({
      ...previous,
      due_text:
        previous.due_text === "Today" || previous.due_text === "ఈ రోజు"
          ? next === "te-IN"
            ? "ఈ రోజు"
            : "Today"
          : previous.due_text,
    }));
    setNoteForm((previous) => ({
      ...previous,
      tag:
        previous.tag === "General" || previous.tag === "సాధారణం"
          ? next === "te-IN"
            ? "సాధారణం"
            : "General"
          : previous.tag,
    }));
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  };

  const handleAuthSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const response =
        authMode === "signup"
          ? await ammaApi.signUp({
              full_name: fullName.trim(),
              email: email.trim(),
              password,
              captcha_answer: captchaAnswer.trim(),
              captcha_token: captchaToken,
            })
          : await ammaApi.signIn({
              email: email.trim(),
              password,
              captcha_answer: captchaAnswer.trim(),
              captcha_token: captchaToken,
            });
      localStorage.setItem(TOKEN_STORAGE_KEY, response.token);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.user));
      setCurrentUser(response.user);
      setAuthToken(response.token);
      setPassword("");
      setCaptchaAnswer("");
      setErrorBanner("");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : t.authError);
      void loadCaptcha();
    } finally {
      setAuthLoading(false);
    }
  };

  const speakText = (text: string) => {
    if (!autoSpeak || !text || typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language;
      utterance.rate = 0.96;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
    }
  };

  const submitVoiceTranscript = async (value: string) => {
    const clean = value.trim();
    if (!clean || !authToken) return;
    if (isSafetyCommand(clean)) {
      const focus = /\b(?:help|emergency)\b|(?:సహాయం|అత్యవసర)/iu.test(clean)
        ? "sos"
        : "destination";
      setActiveTab("safety");
      setSafetyCommand({ id: Date.now(), transcript: clean, focus });
      setSpokenResponse(
        focus === "sos"
          ? language === "te-IN"
            ? "మీకు సహాయం కావాలంటే AMMA భద్రత ఇక్కడ ఉంది."
            : "AMMA Safety is here if you need help."
          : language === "te-IN"
            ? "మీ ప్రయాణానికి సురక్షితంగా సహాయం చేస్తాను."
            : "Let’s find your destination together.",
      );
      setLastIntent("safety_assistance");
      if (focus !== "sos") {
        speakText(
          language === "te-IN"
            ? "మీ ప్రయాణానికి సురక్షితంగా సహాయం చేస్తాను."
            : "Let’s find your destination together.",
        );
      }
      return;
    }
    setErrorBanner("");
    setStatusBanner("");
    setVoiceLoading(true);
    try {
      const response = await ammaApi.submitVoiceIntent(authToken, clean, language);
      setSpokenResponse(response.spoken_response || "");
      setLastIntent(response.intent || "");
      if (response.mode_notice) setStatusBanner(response.mode_notice);

      if (response.intent === "add_medication" || response.intent === "health_concern") {
        setActiveTab("health");
        speakText(response.spoken_response || "");
      } else if (response.intent === "play_memory") {
        setActiveTab("memories");
        setMemorySearch("");
        setMemoryCategoryFilter("All");
        const matchedMemory =
          response.matched_items?.find(
            (item): item is MemoryItem =>
              typeof item === "object" &&
              item !== null &&
              "id" in item &&
              typeof item.id === "number",
          ) ?? memories[0];
        if (matchedMemory && typeof matchedMemory.id === "number") {
          setActiveAudioId(matchedMemory.id);
          setPendingAutoPlayId(matchedMemory.id);
          const directAudio = audioRefs.current[matchedMemory.id];
          if (directAudio) {
            directAudio.preload = "metadata";
            directAudio.load();
            directAudio.currentTime = 0;
            void directAudio.play().catch(() => {
              // pendingAutoPlayId effect will retry once tab & memories render
            });
          }
        } else {
          speakText(response.spoken_response || "");
        }
      } else if (
        response.intent === "add_reminder_task" ||
        response.intent === "add_note" ||
        response.intent === "retrieve_note"
      ) {
        setActiveTab("everyday");
        speakText(response.spoken_response || "");
      } else {
        speakText(response.spoken_response || "");
      }

      await refreshAllData(authToken, {
        memoryQuery: response.intent === "play_memory" ? "" : memorySearch,
        memoryCategory: response.intent === "play_memory" ? "All" : memoryCategoryFilter,
        noteQuery: noteSearch,
      });
    } catch (error) {
      reportApiError(error);
    } finally {
      setVoiceLoading(false);
    }
  };

  const toggleSpeechRecognition = () => {
    setErrorBanner("");
    const speechWindow = window as WindowWithSpeechRecognition;
    const SpeechRecognition =
      speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setErrorBanner(t.voiceUnsupported);
      return;
    }
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    let finalText = "";
    let latestInterimText = "";
    let hadError = false;

    recognition.onstart = () => {
      hadError = false;
      setIsListening(true);
    };
    recognition.onresult = (event) => {
      let interimText = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        const phrase = result?.[0]?.transcript;
        if (!phrase) continue;
        if (result?.isFinal) finalText += `${phrase} `;
        else interimText += phrase;
      }
      latestInterimText = interimText.trim();
      setTranscript(`${finalText}${interimText}`.trim());
    };
    recognition.onerror = (event) => {
      hadError = true;
      setIsListening(false);
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
      }
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setErrorBanner(
          "Microphone permission was blocked. Allow microphone access for localhost:5173 in Chrome or type your command below.",
        );
      } else if (event.error === "audio-capture") {
        setErrorBanner(
          "No active microphone input could be captured. Check Chrome's mic permission/device or type your command below.",
        );
      } else if (event.error === "no-speech") {
        setErrorBanner("No speech detected. Try speaking again or type your command below.");
      } else if (event.error !== "aborted") {
        setErrorBanner(`Voice recognition issue (${event.error}). You can also type directly.`);
      }
    };
    recognition.onend = () => {
      setIsListening(false);
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
      }
      const phrase = (finalText || latestInterimText).trim();
      if (!hadError && phrase) {
        setTranscript(phrase);
        void submitVoiceTranscript(phrase);
      }
    };
    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch (error) {
      setIsListening(false);
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
      }
      setErrorBanner(error instanceof Error ? error.message : t.voiceUnsupported);
    }
  };

  const currentQuery = (): WorkspaceQuery => ({
    memoryQuery: memorySearch,
    memoryCategory: memoryCategoryFilter,
    noteQuery: noteSearch,
  });

  const addMedication = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!medicationForm.medicine_name.trim()) return;
    try {
      await ammaApi.createMedication(authToken, {
        ...medicationForm,
        medicine_name: medicationForm.medicine_name.trim(),
        dosage: medicationForm.dosage.trim() || "Not specified",
      });
      setMedicationForm(initialMedication);
      await refreshAllData(authToken, currentQuery());
    } catch (error) {
      reportApiError(error);
    }
  };

  const toggleMedication = async (medication: Medication) => {
    try {
      await ammaApi.updateMedication(authToken, medication.id, medication.taken_today ? 0 : 1);
      await refreshAllData(authToken, currentQuery());
    } catch (error) {
      reportApiError(error);
    }
  };

  const deleteMedication = async (medicationId: number) => {
    try {
      await ammaApi.deleteMedication(authToken, medicationId);
      await refreshAllData(authToken, currentQuery());
    } catch (error) {
      reportApiError(error);
    }
  };

  const addHealthRecord = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!healthForm.complaint.trim() || !healthForm.symptoms.trim()) return;
    try {
      await ammaApi.createHealthRecord(authToken, {
        ...healthForm,
        complaint: healthForm.complaint.trim(),
        symptoms: healthForm.symptoms.trim(),
        duration: healthForm.duration.trim() || "Not specified",
      });
      setHealthForm(initialHealthRecord);
      await refreshAllData(authToken, currentQuery());
    } catch (error) {
      reportApiError(error);
    }
  };

  const deleteHealthRecord = async (recordId: number) => {
    try {
      await ammaApi.deleteHealthRecord(authToken, recordId);
      await refreshAllData(authToken, currentQuery());
    } catch (error) {
      reportApiError(error);
    }
  };

  const startAudioRecording = async () => {
    setErrorBanner("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setErrorBanner(t.recordingUnsupported);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioStreamRef.current = stream;
      audioChunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || "audio/webm" });
        const recordedFile = new File([blob], `amma-memory-${Date.now()}.webm`, {
          type: blob.type || "audio/webm",
        });
        setMemoryFile(recordedFile);
        stream.getTracks().forEach((track) => track.stop());
        audioStreamRef.current = null;
        setIsRecordingAudio(false);
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecordingAudio(true);
    } catch (error) {
      setErrorBanner(error instanceof Error ? error.message : t.recordingUnsupported);
    }
  };

  const stopAudioRecording = () => {
    if (mediaRecorderRef.current?.state === "recording") mediaRecorderRef.current.stop();
  };

  const saveMemory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!memoryTitle.trim() || !memoryFile) {
      setErrorBanner(t.noAudio);
      return;
    }
    setIsSavingMemory(true);
    try {
      await ammaApi.createMemory(authToken, {
        title: memoryTitle.trim(),
        person_or_category: memoryCategory,
        description: memoryDescription.trim(),
        audio_file: memoryFile,
      });
      setMemoryTitle("");
      setMemoryDescription("");
      setMemoryFile(null);
      await refreshAllData(authToken, currentQuery());
    } catch (error) {
      reportApiError(error);
    } finally {
      setIsSavingMemory(false);
    }
  };

  const deleteMemory = async (memoryId: number) => {
    try {
      await ammaApi.deleteMemory(authToken, memoryId);
      if (activeAudioId === memoryId) setActiveAudioId(null);
      await refreshAllData(authToken, currentQuery());
    } catch (error) {
      reportApiError(error);
    }
  };

  const addReminder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reminderForm.title.trim()) return;
    try {
      await ammaApi.createEverydayItem(authToken, {
        ...reminderForm,
        title: reminderForm.title.trim(),
        due_text: reminderForm.due_text.trim() || "Soon",
      });
      setReminderForm(initialReminder);
      await refreshAllData(authToken, currentQuery());
    } catch (error) {
      reportApiError(error);
    }
  };

  const toggleEverydayItem = async (item: EverydayItem) => {
    try {
      await ammaApi.updateEverydayItem(authToken, item.id, item.completed ? 0 : 1);
      await refreshAllData(authToken, currentQuery());
    } catch (error) {
      reportApiError(error);
    }
  };

  const deleteEverydayItem = async (itemId: number) => {
    try {
      await ammaApi.deleteEverydayItem(authToken, itemId);
      await refreshAllData(authToken, currentQuery());
    } catch (error) {
      reportApiError(error);
    }
  };

  const saveNote = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!noteForm.content.trim()) return;
    try {
      await ammaApi.createNote(authToken, {
        title: noteForm.title.trim() || noteForm.content.trim().slice(0, 40),
        content: noteForm.content.trim(),
        tag: noteForm.tag.trim() || "General",
      });
      setNoteForm(initialNote);
      await refreshAllData(authToken, currentQuery());
    } catch (error) {
      reportApiError(error);
    }
  };

  const deleteNote = async (noteId: number) => {
    try {
      await ammaApi.deleteNote(authToken, noteId);
      await refreshAllData(authToken, currentQuery());
    } catch (error) {
      reportApiError(error);
    }
  };

  const getCategoryLabel = (category: string) => {
    if (category === "Mother") return t.categoryMother;
    if (category === "Father") return t.categoryFather;
    if (category === "Family") return t.categoryFamily;
    if (category === "Singing") return t.categorySinging;
    if (category === "Motivation") return t.categoryMotivation;
    return t.categoryGeneral;
  };

  if (!isHydrated || (authToken && isCheckingSession)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-6 text-foreground">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
            <AudioLines className="size-6" aria-hidden="true" />
          </div>
          <p className="text-sm text-muted-foreground">{t.loading}</p>
        </div>
      </main>
    );
  }

  if (!authToken || !currentUser) {
    return (
      <main className="min-h-screen bg-background text-foreground">
        <div className="mx-auto grid min-h-screen max-w-7xl grid-cols-1 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="relative flex min-h-[28rem] flex-col justify-between overflow-hidden bg-secondary px-6 py-7 sm:px-10 lg:min-h-screen lg:px-14 lg:py-12">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <AudioLines className="size-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-display text-2xl font-semibold leading-none">AMMA</p>
                <p className="mt-1 text-[11px] text-muted-foreground">{t.support}</p>
              </div>
            </div>

            <div className="relative z-10 max-w-xl py-12 lg:py-16">
              <p className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-amma-terracotta">
                <Heart className="size-4" aria-hidden="true" /> {t.authEyebrow}
              </p>
              <h1 className="font-display text-5xl font-semibold leading-[1.02] sm:text-6xl">
                {t.authTitle}
              </h1>
              <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">
                {t.authBody}
              </p>
              <p className="mt-8 border-l-2 border-amma-terracotta pl-4 font-display text-xl italic text-foreground">
                {t.tagline}
              </p>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-border pt-5">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="size-4 text-amma-sage" aria-hidden="true" />
                <span>{t.captcha}</span>
              </div>
              <LanguageToggle language={language} onChange={handleLanguageChange} compact />
            </div>
          </section>

          <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-16">
            <div className="w-full max-w-md">
              <div className="mb-8 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-amma-terracotta">
                    {t.authEyebrow}
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-semibold">
                    {authMode === "signin" ? t.signIn : t.signUp}
                  </h2>
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Languages className="size-4" aria-hidden="true" />
                  {t.language}
                </div>
              </div>

              <div className="mb-6 grid grid-cols-2 gap-1 rounded-md bg-secondary p-1">
                <Button
                  type="button"
                  variant={authMode === "signin" ? "default" : "ghost"}
                  onClick={() => {
                    setAuthMode("signin");
                    setAuthError("");
                    void loadCaptcha();
                  }}
                  aria-pressed={authMode === "signin"}
                >
                  {t.signIn}
                </Button>
                <Button
                  type="button"
                  variant={authMode === "signup" ? "default" : "ghost"}
                  onClick={() => {
                    setAuthMode("signup");
                    setAuthError("");
                    void loadCaptcha();
                  }}
                  aria-pressed={authMode === "signup"}
                >
                  {t.signUp}
                </Button>
              </div>

              {authError && (
                <div
                  className="mb-5 flex items-start gap-2 rounded-md border border-destructive/25 bg-destructive/5 px-3 py-2.5 text-sm text-destructive"
                  role="alert"
                >
                  <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span>{authError}</span>
                </div>
              )}

              <form className="space-y-4" onSubmit={handleAuthSubmit}>
                {authMode === "signup" && (
                  <label className="block space-y-1.5 text-sm font-medium">
                    <span>{t.fullName}</span>
                    <Input
                      autoComplete="name"
                      required
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      placeholder={t.fullName}
                    />
                  </label>
                )}
                <label className="block space-y-1.5 text-sm font-medium">
                  <span>{t.email}</span>
                  <Input
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                  />
                </label>
                <label className="block space-y-1.5 text-sm font-medium">
                  <span>{t.password}</span>
                  <Input
                    type="password"
                    autoComplete={authMode === "signup" ? "new-password" : "current-password"}
                    minLength={authMode === "signup" ? 6 : undefined}
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={authMode === "signup" ? "••••••••" : t.password}
                  />
                </label>

                <div className="rounded-md border border-border bg-secondary/60 p-3.5">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label htmlFor="captcha-answer" className="text-sm font-semibold">
                      {t.captcha}
                    </label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setAuthError("");
                        void loadCaptcha();
                      }}
                    >
                      <Activity className="size-3.5" aria-hidden="true" />
                      {t.refresh}
                    </Button>
                  </div>
                  <div className="grid grid-cols-[1fr_1.2fr] gap-2">
                    <div className="flex min-h-10 items-center rounded-md border border-border bg-background px-3 font-mono text-base font-semibold tracking-wider">
                      {captchaQuestion || "…"}
                    </div>
                    <Input
                      id="captcha-answer"
                      aria-label={t.captchaAnswer}
                      inputMode="numeric"
                      autoComplete="off"
                      required
                      value={captchaAnswer}
                      onChange={(event) => setCaptchaAnswer(event.target.value)}
                      placeholder={t.captchaAnswer}
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={authLoading || !captchaToken}
                  className="mt-2 w-full"
                >
                  {authLoading ? t.verifying : authMode === "signin" ? t.enterHome : t.createHome}
                  {!authLoading && <ChevronRight className="size-4" aria-hidden="true" />}
                </Button>
              </form>

              <p className="mt-6 text-center text-xs leading-5 text-muted-foreground">
                {t.tagline}
              </p>
            </div>
          </section>
        </div>
      </main>
    );
  }

  const displayName = (currentUser.full_name || "Member").trim();
  const takenCount = medications.filter((medication) => Boolean(medication.taken_today)).length;
  const completedCount = everydayItems.filter((item) => Boolean(item.completed)).length;
  const navItems: Array<{ id: TabId; label: string; icon: typeof House }> = [
    { id: "home", label: t.home, icon: House },
    { id: "health", label: t.health, icon: Stethoscope },
    { id: "memories", label: t.memories, icon: Music2 },
    { id: "everyday", label: t.everyday, icon: Bell },
    { id: "safety", label: t.safety, icon: ShieldAlert },
  ];

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card/80">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <AudioLines className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-2xl font-semibold leading-none">AMMA</p>
              <p className="mt-1 hidden truncate text-[11px] text-muted-foreground sm:block">
                {t.tagline}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <LanguageToggle language={language} onChange={handleLanguageChange} compact />
            <Button
              type="button"
              variant={autoSpeak ? "secondary" : "outline"}
              size="sm"
              aria-pressed={autoSpeak}
              onClick={() => {
                setAutoSpeak((enabled) => !enabled);
                if (autoSpeak && "speechSynthesis" in window) window.speechSynthesis.cancel();
              }}
              title={autoSpeak ? t.voiceOn : t.voiceOff}
            >
              {autoSpeak ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
              <span className="hidden sm:inline">{autoSpeak ? t.voiceOn : t.voiceOff}</span>
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => handleLogout()}>
              <LogOut aria-hidden="true" />
              <span className="hidden sm:inline">{t.signOut}</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pb-28 pt-5 sm:px-6 sm:pt-7 lg:px-8 lg:pb-12">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-amma-terracotta">
              {t.support}
            </p>
            <h1 className="font-display text-3xl font-semibold sm:text-4xl">
              {t.homeTitle.replace("{name}", displayName)}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{t.homeSubtitle}</p>
          </div>
          <p className="max-w-full break-all text-xs text-muted-foreground sm:text-right">
            {currentUser.email}
          </p>
        </div>

        <nav className="mb-6 hidden gap-2 border-b border-border pb-3 sm:flex" aria-label={t.home}>
          {navItems.map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              type="button"
              variant={activeTab === id ? "default" : "ghost"}
              aria-pressed={activeTab === id}
              onClick={() => setActiveTab(id)}
              className="gap-2"
            >
              <Icon aria-hidden="true" />
              {label}
            </Button>
          ))}
        </nav>

        {errorBanner && (
          <div
            className="mb-5 flex items-start gap-2 rounded-md border border-destructive/25 bg-destructive/5 px-3 py-2.5 text-sm text-destructive"
            role="alert"
          >
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{errorBanner}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="ml-auto size-7 shrink-0"
              onClick={() => setErrorBanner("")}
              aria-label={t.delete}
            >
              <X aria-hidden="true" />
            </Button>
          </div>
        )}

        <section className="mb-5 overflow-hidden rounded-lg border border-border bg-card sm:mb-7">
          <div className="grid gap-3 p-3 sm:gap-5 sm:p-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:p-7">
            <div>
              <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-amma-terracotta">
                <Sparkles className="size-4" aria-hidden="true" /> {t.voiceCompanion}
              </p>
              <h2 className="font-display text-2xl font-semibold sm:text-3xl">{t.voiceTitle}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{t.voicePrompt}</p>
              <p className="mt-2 hidden text-xs text-muted-foreground sm:block">{t.voiceExample}</p>
            </div>

            <div className="min-w-0">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <VoiceWave active={isListening || isSpeaking || voiceLoading} />
                  <span className="text-xs font-semibold text-muted-foreground" aria-live="polite">
                    {isListening ? t.listening : voiceLoading ? t.thinking : t.ready}
                  </span>
                </div>
                <Button
                  type="button"
                  variant={isListening ? "destructive" : "default"}
                  onClick={toggleSpeechRecognition}
                  disabled={voiceLoading}
                >
                  {isListening ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />}
                  {isListening ? t.stopListening : t.speak}
                </Button>
              </div>
              <Textarea
                rows={2}
                value={transcript}
                onChange={(event) => setTranscript(event.target.value)}
                placeholder={t.typedPrompt}
                aria-label={t.typedPrompt}
                className="min-h-16 resize-y bg-background sm:min-h-20"
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">
                  {language === "te-IN" ? "తెలుగు · te-IN" : "English · en-IN"}
                </span>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => void submitVoiceTranscript(transcript)}
                  disabled={voiceLoading || !transcript.trim()}
                >
                  <Send aria-hidden="true" /> {t.sendToAmma}
                </Button>
              </div>
            </div>
          </div>

          {(spokenResponse || statusBanner) && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-secondary/50 px-4 py-3 sm:px-6">
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-primary">
                    {t.spokenReply}
                  </p>
                  {lastIntent && (
                    <span className="rounded-sm bg-card px-2 py-0.5 text-[10px] text-muted-foreground">
                      {lastIntent.replaceAll("_", " ")}
                    </span>
                  )}
                </div>
                <p className="text-sm leading-6">{spokenResponse || statusBanner}</p>
                {statusBanner && spokenResponse && (
                  <p className="mt-1 text-xs text-muted-foreground">{statusBanner}</p>
                )}
              </div>
              {spokenResponse && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => speakText(spokenResponse)}
                >
                  <Volume2 aria-hidden="true" /> {t.replay}
                </Button>
              )}
            </div>
          )}
        </section>

        {activeTab === "home" && (
          <section aria-labelledby="overview-heading">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 id="overview-heading" className="font-display text-2xl font-semibold">
                {t.overview}
              </h2>
              {isLoadingWorkspace && (
                <span className="text-xs text-muted-foreground">{t.thinking}</span>
              )}
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              <ModuleSummary
                icon={<Stethoscope aria-hidden="true" />}
                title={t.health}
                count={`${takenCount}/${medications.length} ${t.takenToday}`}
                detail={`${medications.length} ${t.medicines} · ${healthRecords.length} ${t.notes}`}
                action={t.openHealth}
                onOpen={() => setActiveTab("health")}
              />
              <ModuleSummary
                icon={<Music2 aria-hidden="true" />}
                title={t.memories}
                count={`${memories.length} ${t.savedVoices}`}
                detail={t.memoriesTitle}
                action={t.openMemories}
                onOpen={() => setActiveTab("memories")}
              />
              <ModuleSummary
                icon={<Bell aria-hidden="true" />}
                title={t.everyday}
                count={`${completedCount}/${everydayItems.length} ${t.tasksDone}`}
                detail={`${everydayItems.length} ${t.remindersTasks} · ${notes.length} ${t.notes}`}
                action={t.openEveryday}
                onOpen={() => setActiveTab("everyday")}
              />
            </div>
            {!medications.length && !memories.length && !everydayItems.length && !notes.length && (
              <div className="mt-6 flex items-start gap-3 border-t border-border pt-5">
                <Heart className="mt-0.5 size-5 shrink-0 text-amma-terracotta" aria-hidden="true" />
                <div>
                  <h3 className="font-semibold">{t.emptyTitle}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{t.emptyText}</p>
                </div>
              </div>
            )}
          </section>
        )}

        {activeTab === "health" && (
          <section aria-labelledby="health-heading">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-amma-terracotta">
                  {t.health}
                </p>
                <h2 id="health-heading" className="font-display text-3xl font-semibold">
                  {t.healthTitle}
                </h2>
              </div>
              <p className="max-w-xl rounded-md border border-amma-clay/40 bg-amma-clay/10 px-3 py-2 text-xs leading-5 text-foreground">
                {t.prototypeNote}
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
              <section
                className="rounded-lg border border-border bg-card p-4 sm:p-5"
                aria-labelledby="medication-heading"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-9 items-center justify-center rounded-md bg-secondary text-primary">
                      <Clock3 className="size-4" aria-hidden="true" />
                    </div>
                    <h3 id="medication-heading" className="font-semibold">
                      {t.medicationSchedule}
                    </h3>
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">
                    {takenCount}/{medications.length} {t.takenToday}
                  </span>
                </div>

                <form onSubmit={addMedication} className="grid gap-2 sm:grid-cols-2">
                  <label className="space-y-1 text-xs font-medium sm:col-span-2">
                    <span>{t.medicineName}</span>
                    <Input
                      required
                      value={medicationForm.medicine_name}
                      onChange={(event) =>
                        setMedicationForm((previous) => ({
                          ...previous,
                          medicine_name: event.target.value,
                        }))
                      }
                      placeholder={t.medicineName}
                    />
                  </label>
                  <label className="space-y-1 text-xs font-medium">
                    <span>{t.dosage}</span>
                    <Input
                      value={medicationForm.dosage}
                      onChange={(event) =>
                        setMedicationForm((previous) => ({
                          ...previous,
                          dosage: event.target.value,
                        }))
                      }
                      placeholder={t.dosage}
                    />
                  </label>
                  <label className="space-y-1 text-xs font-medium">
                    <span>{t.frequency}</span>
                    <Input
                      value={medicationForm.frequency}
                      onChange={(event) =>
                        setMedicationForm((previous) => ({
                          ...previous,
                          frequency: event.target.value,
                        }))
                      }
                      placeholder={t.frequency}
                    />
                  </label>
                  <label className="space-y-1 text-xs font-medium">
                    <span>{t.time}</span>
                    <Input
                      value={medicationForm.schedule_time}
                      onChange={(event) =>
                        setMedicationForm((previous) => ({
                          ...previous,
                          schedule_time: event.target.value,
                        }))
                      }
                      placeholder={t.time}
                    />
                  </label>
                  <label className="space-y-1 text-xs font-medium">
                    <span>{t.medicationNotes}</span>
                    <Input
                      value={medicationForm.notes}
                      onChange={(event) =>
                        setMedicationForm((previous) => ({
                          ...previous,
                          notes: event.target.value,
                        }))
                      }
                      placeholder={t.medicationNotes}
                    />
                  </label>
                  <Button type="submit" className="mt-1 sm:col-span-2">
                    <Plus aria-hidden="true" /> {t.addMedication}
                  </Button>
                </form>

                <div className="mt-5 divide-y divide-border border-t border-border">
                  {medications.length === 0 ? (
                    <p className="py-4 text-sm text-muted-foreground">{t.noMedications}</p>
                  ) : (
                    medications.map((medication) => (
                      <div key={medication.id} className="flex items-center gap-3 py-3">
                        <Checkbox
                          checked={Boolean(medication.taken_today)}
                          onCheckedChange={() => void toggleMedication(medication)}
                          aria-label={medication.taken_today ? t.markNotTaken : t.markTaken}
                        />
                        <div className="min-w-0 flex-1">
                          <p
                            className={`truncate text-sm font-semibold ${medication.taken_today ? "text-muted-foreground line-through" : ""}`}
                          >
                            {medication.medicine_name}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {medication.schedule_time} · {medication.frequency} ·{" "}
                            {medication.dosage}
                          </p>
                        </div>
                        <span className="hidden text-xs text-muted-foreground sm:inline">
                          {medication.taken_today ? t.taken : t.notTaken}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-8 shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => void deleteMedication(medication.id)}
                          aria-label={`${t.delete}: ${medication.medicine_name}`}
                          title={t.delete}
                        >
                          <Trash2 aria-hidden="true" />
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </section>

              <div className="space-y-5">
                <section
                  className="rounded-lg border border-border bg-card p-4 sm:p-5"
                  aria-labelledby="symptom-heading"
                >
                  <div className="mb-4 flex items-center gap-2.5">
                    <div className="flex size-9 items-center justify-center rounded-md bg-secondary text-primary">
                      <Activity className="size-4" aria-hidden="true" />
                    </div>
                    <h3 id="symptom-heading" className="font-semibold">
                      {t.symptomLogger}
                    </h3>
                  </div>
                  <form onSubmit={addHealthRecord} className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="space-y-1 text-xs font-medium">
                        <span>{t.mainConcern}</span>
                        <Input
                          required
                          value={healthForm.complaint}
                          onChange={(event) =>
                            setHealthForm((previous) => ({
                              ...previous,
                              complaint: event.target.value,
                            }))
                          }
                          placeholder={t.mainConcern}
                        />
                      </label>
                      <label className="space-y-1 text-xs font-medium">
                        <span>{t.duration}</span>
                        <Input
                          value={healthForm.duration}
                          onChange={(event) =>
                            setHealthForm((previous) => ({
                              ...previous,
                              duration: event.target.value,
                            }))
                          }
                          placeholder={t.duration}
                        />
                      </label>
                    </div>
                    <label className="block space-y-1 text-xs font-medium">
                      <span>{t.symptoms}</span>
                      <Textarea
                        required
                        rows={3}
                        value={healthForm.symptoms}
                        onChange={(event) =>
                          setHealthForm((previous) => ({
                            ...previous,
                            symptoms: event.target.value,
                          }))
                        }
                        placeholder={t.symptoms}
                      />
                    </label>
                    <div>
                      <p className="mb-2 text-xs font-medium">{t.severity}</p>
                      <div className="flex flex-wrap gap-2">
                        {(["Mild", "Moderate", "Severe"] as const).map((severity) => {
                          const label =
                            severity === "Mild"
                              ? t.mild
                              : severity === "Moderate"
                                ? t.moderate
                                : t.severe;
                          return (
                            <Button
                              key={severity}
                              type="button"
                              size="sm"
                              variant={healthForm.severity === severity ? "secondary" : "outline"}
                              aria-pressed={healthForm.severity === severity}
                              onClick={() =>
                                setHealthForm((previous) => ({ ...previous, severity }))
                              }
                            >
                              {label}
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                    <label className="block space-y-1 text-xs font-medium">
                      <span>{t.additionalInfo}</span>
                      <Input
                        value={healthForm.additional_info}
                        onChange={(event) =>
                          setHealthForm((previous) => ({
                            ...previous,
                            additional_info: event.target.value,
                          }))
                        }
                        placeholder={t.additionalInfo}
                      />
                    </label>
                    <Button type="submit">
                      <Plus aria-hidden="true" /> {t.saveHealthRecord}
                    </Button>
                  </form>
                </section>

                <section
                  className="rounded-lg border border-border bg-card p-4 sm:p-5"
                  aria-labelledby="health-records-heading"
                >
                  <div className="mb-3 flex items-center gap-2">
                    <BookOpen className="size-4 text-amma-terracotta" aria-hidden="true" />
                    <h3 id="health-records-heading" className="font-semibold">
                      {t.recentHealthNotes}
                    </h3>
                  </div>
                  {healthRecords.length === 0 ? (
                    <p className="text-sm text-muted-foreground">{t.noHealthRecords}</p>
                  ) : (
                    <div className="space-y-3">
                      {healthRecords.map((record) => (
                        <HealthRecordRow
                          key={record.id}
                          record={record}
                          t={t}
                          onDelete={() => void deleteHealthRecord(record.id)}
                        />
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </div>
          </section>
        )}

        {activeTab === "memories" && (
          <section aria-labelledby="memories-heading">
            <div className="mb-4">
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-amma-terracotta">
                {t.memories}
              </p>
              <h2 id="memories-heading" className="font-display text-3xl font-semibold">
                {t.memoriesTitle}
              </h2>
            </div>

            <div className="grid gap-5 lg:grid-cols-[0.82fr_1.18fr]">
              <section
                className="rounded-lg border border-border bg-card p-4 sm:p-5"
                aria-labelledby="record-memory-heading"
              >
                <div className="mb-4 flex items-center gap-2.5">
                  <div className="flex size-9 items-center justify-center rounded-md bg-secondary text-primary">
                    <Mic className="size-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 id="record-memory-heading" className="font-semibold">
                      {t.recordMemory}
                    </h3>
                    <p className="text-xs text-muted-foreground">{t.tagline}</p>
                  </div>
                </div>
                <form onSubmit={saveMemory} className="space-y-3">
                  <label className="block space-y-1 text-xs font-medium">
                    <span>{t.memoryName}</span>
                    <Input
                      required
                      value={memoryTitle}
                      onChange={(event) => setMemoryTitle(event.target.value)}
                      placeholder={t.memoryName}
                    />
                  </label>
                  <div>
                    <p className="mb-2 text-xs font-medium">{t.category}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {MEMORY_CATEGORIES.map((category) => (
                        <Button
                          key={category}
                          type="button"
                          variant={memoryCategory === category ? "secondary" : "outline"}
                          size="sm"
                          aria-pressed={memoryCategory === category}
                          onClick={() => setMemoryCategory(category)}
                        >
                          {getCategoryLabel(category)}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <label className="block space-y-1 text-xs font-medium">
                    <span>{t.description}</span>
                    <Input
                      value={memoryDescription}
                      onChange={(event) => setMemoryDescription(event.target.value)}
                      placeholder={t.description}
                    />
                  </label>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant={isRecordingAudio ? "destructive" : "outline"}
                      onClick={
                        isRecordingAudio ? stopAudioRecording : () => void startAudioRecording()
                      }
                    >
                      {isRecordingAudio ? (
                        <MicOff aria-hidden="true" />
                      ) : (
                        <Mic aria-hidden="true" />
                      )}
                      {isRecordingAudio ? t.stopRecording : t.record}
                    </Button>
                    <Input
                      type="file"
                      accept="audio/*"
                      className="sr-only"
                      aria-label={t.uploadAudio}
                      id="memory-audio-file"
                      onChange={(event) => setMemoryFile(event.target.files?.[0] ?? null)}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => document.getElementById("memory-audio-file")?.click()}
                    >
                      <Upload aria-hidden="true" /> {t.uploadAudio}
                    </Button>
                  </div>
                  {isRecordingAudio && (
                    <div
                      className="flex items-center gap-2 text-xs font-medium text-destructive"
                      aria-live="polite"
                    >
                      <span className="size-2 rounded-full bg-destructive" />
                      {t.recording}
                    </div>
                  )}
                  {memoryFile && (
                    <div className="flex items-center gap-2 rounded-md bg-secondary px-3 py-2 text-xs">
                      <AudioLines className="size-4 shrink-0 text-primary" aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate">{memoryFile.name}</span>
                      <span className="shrink-0 text-muted-foreground">{t.chosenFile}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-7 shrink-0"
                        aria-label={t.delete}
                        onClick={() => setMemoryFile(null)}
                      >
                        <X aria-hidden="true" />
                      </Button>
                    </div>
                  )}
                  <Button type="submit" disabled={isSavingMemory} className="w-full">
                    <Plus aria-hidden="true" /> {isSavingMemory ? t.verifying : t.saveMemory}
                  </Button>
                </form>
              </section>

              <section aria-labelledby="saved-memories-heading">
                <div className="mb-3 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-3">
                    <h3 id="saved-memories-heading" className="font-display text-2xl font-semibold">
                      {t.savedMemories}
                    </h3>
                    <span className="text-xs text-muted-foreground">{memories.length}</span>
                  </div>
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <Input
                      value={memorySearch}
                      onChange={(event) => setMemorySearch(event.target.value)}
                      placeholder={t.searchMemories}
                      aria-label={t.searchMemories}
                      className="pl-9"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5" aria-label={t.category}>
                    {["All", ...MEMORY_CATEGORIES].map((category) => (
                      <Button
                        key={category}
                        type="button"
                        variant={memoryCategoryFilter === category ? "default" : "outline"}
                        size="sm"
                        aria-pressed={memoryCategoryFilter === category}
                        onClick={() => setMemoryCategoryFilter(category)}
                      >
                        {category === "All" ? t.allCategories : getCategoryLabel(category)}
                      </Button>
                    ))}
                  </div>
                </div>

                {memories.length === 0 ? (
                  <div className="border-t border-border py-5 text-sm text-muted-foreground">
                    {t.noMemories}
                  </div>
                ) : (
                  <div className="divide-y divide-border border-t border-border">
                    {memories.map((memory) => (
                      <article key={memory.id} className="py-4">
                        <div className="mb-2 flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="mb-1 flex flex-wrap items-center gap-2">
                              <span className="rounded-sm bg-secondary px-2 py-0.5 text-[11px] font-medium text-primary">
                                {getCategoryLabel(memory.person_or_category)}
                              </span>
                              <h4 className="font-semibold">{memory.title}</h4>
                            </div>
                            {memory.description && (
                              <p className="text-sm text-muted-foreground">{memory.description}</p>
                            )}
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8 shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => void deleteMemory(memory.id)}
                            aria-label={`${t.delete}: ${memory.title}`}
                            title={t.delete}
                          >
                            <Trash2 aria-hidden="true" />
                          </Button>
                        </div>
                        <audio
                          ref={(element) => {
                            if (element) audioRefs.current[memory.id] = element;
                            else delete audioRefs.current[memory.id];
                          }}
                          controls
                          preload="metadata"
                          onPlay={() => setActiveAudioId(memory.id)}
                          onEnded={() => setActiveAudioId(null)}
                          src={ammaApi.getAudioUrl(memory.id, authToken)}
                          className={`w-full ${activeAudioId === memory.id ? "audio-active" : ""}`}
                        />
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </section>
        )}

        {activeTab === "everyday" && (
          <section aria-labelledby="everyday-heading">
            <div className="mb-4">
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-amma-terracotta">
                {t.everyday}
              </p>
              <h2 id="everyday-heading" className="font-display text-3xl font-semibold">
                {t.everydayTitle}
              </h2>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <section
                className="rounded-lg border border-border bg-card p-4 sm:p-5"
                aria-labelledby="tasks-heading"
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-9 items-center justify-center rounded-md bg-secondary text-primary">
                      <Bell className="size-4" aria-hidden="true" />
                    </div>
                    <h3 id="tasks-heading" className="font-semibold">
                      {t.remindersTasks}
                    </h3>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {completedCount}/{everydayItems.length}
                  </span>
                </div>
                <form onSubmit={addReminder} className="space-y-2.5">
                  <label className="block space-y-1 text-xs font-medium">
                    <span>{t.taskName}</span>
                    <Input
                      required
                      value={reminderForm.title}
                      onChange={(event) =>
                        setReminderForm((previous) => ({ ...previous, title: event.target.value }))
                      }
                      placeholder={t.taskName}
                    />
                  </label>
                  <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
                    <Input
                      value={reminderForm.due_text}
                      onChange={(event) =>
                        setReminderForm((previous) => ({
                          ...previous,
                          due_text: event.target.value,
                        }))
                      }
                      placeholder={t.dueText}
                      aria-label={t.dueText}
                    />
                    <div className="flex gap-1 rounded-md bg-secondary p-1">
                      <Button
                        type="button"
                        size="sm"
                        variant={reminderForm.item_type === "task" ? "default" : "ghost"}
                        aria-pressed={reminderForm.item_type === "task"}
                        onClick={() =>
                          setReminderForm((previous) => ({ ...previous, item_type: "task" }))
                        }
                      >
                        {t.task}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={reminderForm.item_type === "reminder" ? "default" : "ghost"}
                        aria-pressed={reminderForm.item_type === "reminder"}
                        onClick={() =>
                          setReminderForm((previous) => ({ ...previous, item_type: "reminder" }))
                        }
                      >
                        {t.reminder}
                      </Button>
                    </div>
                  </div>
                  <Button type="submit">
                    <Plus aria-hidden="true" /> {t.addItem}
                  </Button>
                </form>

                <div className="mt-5 divide-y divide-border border-t border-border">
                  {everydayItems.length === 0 ? (
                    <p className="py-4 text-sm text-muted-foreground">{t.noTasks}</p>
                  ) : (
                    everydayItems.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 py-3">
                        <Checkbox
                          checked={Boolean(item.completed)}
                          onCheckedChange={() => void toggleEverydayItem(item)}
                          aria-label={item.completed ? t.markNotTaken : t.markTaken}
                        />
                        <div className="min-w-0 flex-1">
                          <p
                            className={`truncate text-sm font-medium ${item.completed ? "text-muted-foreground line-through" : ""}`}
                          >
                            {item.title}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                            {item.item_type === "reminder" ? (
                              <Bell className="size-3" aria-hidden="true" />
                            ) : (
                              <Clock3 className="size-3" aria-hidden="true" />
                            )}
                            {item.due_text}
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-8 shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => void deleteEverydayItem(item.id)}
                          aria-label={`${t.delete}: ${item.title}`}
                          title={t.delete}
                        >
                          <Trash2 aria-hidden="true" />
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </section>

              <section
                className="rounded-lg border border-border bg-card p-4 sm:p-5"
                aria-labelledby="notes-heading"
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-9 items-center justify-center rounded-md bg-secondary text-primary">
                      <BookOpen className="size-4" aria-hidden="true" />
                    </div>
                    <h3 id="notes-heading" className="font-semibold">
                      {t.personalNotes}
                    </h3>
                  </div>
                  <span className="text-xs text-muted-foreground">{notes.length}</span>
                </div>
                <form onSubmit={saveNote} className="space-y-2.5">
                  <Input
                    value={noteForm.title}
                    onChange={(event) =>
                      setNoteForm((previous) => ({ ...previous, title: event.target.value }))
                    }
                    placeholder={t.noteTitle}
                    aria-label={t.noteTitle}
                  />
                  <Textarea
                    required
                    rows={3}
                    value={noteForm.content}
                    onChange={(event) =>
                      setNoteForm((previous) => ({ ...previous, content: event.target.value }))
                    }
                    placeholder={t.noteContent}
                    aria-label={t.noteContent}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Input
                      value={noteForm.tag}
                      onChange={(event) =>
                        setNoteForm((previous) => ({ ...previous, tag: event.target.value }))
                      }
                      placeholder={t.noteTag}
                      aria-label={t.noteTag}
                      className="max-w-48"
                    />
                    <Button type="submit">
                      <Plus aria-hidden="true" /> {t.saveNote}
                    </Button>
                  </div>
                </form>

                <div className="relative mt-5 border-t border-border pt-4">
                  <Search
                    className="pointer-events-none absolute left-3 top-[2.15rem] size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    value={noteSearch}
                    onChange={(event) => setNoteSearch(event.target.value)}
                    placeholder={t.searchNotes}
                    aria-label={t.searchNotes}
                    className="pl-9"
                  />
                  {notes.length === 0 ? (
                    <p className="pt-4 text-sm text-muted-foreground">{t.noNotes}</p>
                  ) : (
                    <div className="mt-3 divide-y divide-border">
                      {notes.map((note) => (
                        <article key={note.id} className="flex items-start gap-3 py-3">
                          <div className="min-w-0 flex-1">
                            <div className="mb-1 flex flex-wrap items-center gap-2">
                              <h4 className="text-sm font-semibold">{note.title}</h4>
                              {note.tag && (
                                <span className="rounded-sm bg-secondary px-2 py-0.5 text-[10px] text-primary">
                                  {note.tag}
                                </span>
                              )}
                            </div>
                            <p className="whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">
                              {note.content}
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8 shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => void deleteNote(note.id)}
                            aria-label={`${t.delete}: ${note.title}`}
                            title={t.delete}
                          >
                            <Trash2 aria-hidden="true" />
                          </Button>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            </div>
          </section>
        )}

        {activeTab === "safety" && (
          <AmmaSafety
            language={language}
            userId={currentUser.id}
            command={safetyCommand}
            onSpeak={speakText}
          />
        )}
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2 shadow-lg backdrop-blur sm:hidden"
        aria-label={t.home}
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {navItems.map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              type="button"
              variant={activeTab === id ? "secondary" : "ghost"}
              aria-pressed={activeTab === id}
              onClick={() => setActiveTab(id)}
              className="h-auto min-h-14 flex-col gap-1 px-1 py-2 text-[10px] leading-tight"
            >
              <Icon className="size-4" aria-hidden="true" />
              <span className="max-w-full whitespace-normal text-center">{label}</span>
            </Button>
          ))}
        </div>
      </nav>
    </main>
  );
}

function ModuleSummary({
  icon,
  title,
  count,
  detail,
  action,
  onOpen,
}: {
  icon: React.ReactNode;
  title: string;
  count: string;
  detail: string;
  action: string;
  onOpen: () => void;
}) {
  return (
    <article className="rounded-lg border border-border bg-card p-4 sm:p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex size-10 items-center justify-center rounded-md bg-secondary text-primary">
          {icon}
        </div>
        <span className="text-xs text-muted-foreground">{count}</span>
      </div>
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 min-h-10 text-sm leading-5 text-muted-foreground">{detail}</p>
      <Button type="button" variant="ghost" size="sm" className="mt-3 px-0" onClick={onOpen}>
        {action} <ChevronRight aria-hidden="true" />
      </Button>
    </article>
  );
}

function HealthRecordRow({
  record,
  t,
  onDelete,
}: {
  record: HealthRecord;
  t: (typeof copy)["en-IN"] | (typeof copy)["te-IN"];
  onDelete: () => void;
}) {
  return (
    <article className="rounded-md border border-border bg-secondary/35 p-3.5">
      <div className="mb-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 className="font-semibold">{record.complaint}</h4>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {record.duration} · {record.severity}
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8 shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          onClick={onDelete}
          aria-label={`${t.delete}: ${record.complaint}`}
          title={t.delete}
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
      <p className="text-sm leading-5">{record.symptoms}</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <div className="border-l-2 border-amma-sage pl-3">
          <p className="text-xs font-semibold">{t.generalGuidance}</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {record.general_guidance || t.medicalFallback}
          </p>
        </div>
        <div className="border-l-2 border-amma-terracotta pl-3">
          <p className="text-xs font-semibold">{t.warningSigns}</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {record.warning_signs || t.warningFallback}
          </p>
        </div>
      </div>
      {record.recommended_next_step && (
        <p className="mt-3 text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">{t.nextStep}: </span>
          {record.recommended_next_step}
        </p>
      )}
    </article>
  );
}
