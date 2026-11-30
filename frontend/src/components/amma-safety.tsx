import {
  AlertTriangle,
  Bike,
  Check,
  ChevronRight,
  Clock3,
  ExternalLink,
  LocateFixed,
  MapPin,
  Mic,
  MicOff,
  Navigation,
  Phone,
  ShieldAlert,
  Share2,
  Siren,
  Users,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createOpenStreetMapLink,
  createRideAppLinks,
  createRideEstimate,
  normalizeIndianDestination,
  searchIndianPlaces,
  type RideEstimate,
  type RideVehicle,
  type SafetyCoordinates,
  type SafetyPlace,
} from "@/lib/amma-safety";

type Language = "en-IN" | "te-IN";
type SafetyStage = "destination" | "confirm" | "vehicle" | "summary";

export interface SafetyCommand {
  id: number;
  transcript: string;
  focus: "destination" | "sos";
}

interface RecentTrip {
  id: number;
  destination: string;
  vehicle: RideVehicle;
  createdAt: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0?: { transcript: string } }> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
}

const safetyCopy = {
  "en-IN": {
    title: "AMMA Safety",
    subtitle: "A calmer way to get there, with family close by.",
    rideTitle: "Where would you like to go?",
    rideBody: "Say the place aloud or enter a few words. We’ll find nearby Indian landmarks.",
    destination: "Destination",
    destinationPlaceholder: "Speak a place, e.g. Guntur bus stand",
    findPlace: "Find place",
    listening: "Listening…",
    speakDestination: "Say destination",
    stopListening: "Stop listening",
    speechUnavailable: "Voice input is not available in this browser. You can enter the place instead.",
    searching: "Finding nearby places…",
    noPlaces: "No close matches yet. Try a nearby landmark or town name.",
    searchError: "Place search did not work. Please try once more.",
    confirmTitle: "Is this the place you mean?",
    yes: "Yes, this is right",
    no: "No, choose another",
    stepOne: "1 · Destination",
    stepTwo: "2 · Ride",
    stepThree: "3 · Family safety",
    chooseRide: "How would you like to travel?",
    auto: "Auto",
    bike: "Bike",
    autoDetail: "A familiar three-wheeler ride",
    bikeDetail: "A quick two-wheeler ride",
    allowLocation: "Allow location to see an approximate distance and fare range.",
    gettingLocation: "Checking your location…",
    locationUnavailable: "Location unavailable. You can still continue; distance and fare need GPS.",
    estimateTitle: "Approximate preview",
    distance: "Estimated distance",
    fare: "Possible fare range",
    estimateNote: "Rough estimate only—not a quote. Actual route and fare are set by the ride app.",
    reviewTrip: "Review safe trip",
    summaryTitle: "Your trip, with family in mind",
    summarySpeech: (vehicle: string, place: string) =>
      `${vehicle} to ${place} confirmed. Family safety alert ready. Book cheyamantara?`,
    summaryBody: "A family alert is ready. Choose a ride app only when you are ready to book.",
    confirmBook: "Yes, show ride apps",
    changeRide: "Change ride",
    openingApps: "Trip added to Recent Safe Trips. Choose an app to continue.",
    recentTrips: "Recent Safe Trips",
    noTrips: "Trips you confirm will appear here while this page is open.",
    familyShare: "Share trip with family",
    shareDone: "Trip details are ready to share.",
    shareError: "Could not open sharing here. Please try again.",
    providers: "Continue with a ride app",
    rapido: "Rapido",
    uber: "Uber",
    ola: "Ola",
    openApp: "Open",
    sourceAttribution: "Place results by OpenStreetMap contributors",
    sosTitle: "Need help right now?",
    sosBody: "Keep one trusted person close, and call them with one tap.",
    contactName: "Family contact name",
    contactPhone: "Family contact phone",
    contactNamePlaceholder: "e.g. Sravani",
    contactPhonePlaceholder: "+91 phone number",
    savedOnDevice: "Emergency contact is saved on this device only.",
    callFamily: "Call family",
    sendLocation: "Send live location alert",
    locationMessage: "Your phone will open a ready-to-send message. You choose when to send it.",
    preparingLocation: "Getting your live location…",
    locationReady: "Location alert is ready. Confirm it in your messaging app.",
    locationError: "Could not get your location. Check location permission and try again.",
    noPhone: "Add a family phone number above before sending an alert.",
    emergencyNote: "For immediate danger, call your local emergency service.",
    sosSpeech: "I’m here with you. You can call family or send your live location now.",
    destinationSpeech: "I found a place. Is this where you would like to go?",
    vehicleSpeech: "Auto kavala leda Bike kavala?",
    voiceYes: "Yes",
    voiceNo: "No",
    voiceChooseVehicle: "Say Auto or Bike.",
    voiceUnsupported: "Voice input is not available here.",
    via: "via",
    locationRequired: "Location is needed for this estimate.",
  },
  "te-IN": {
    title: "AMMA భద్రత",
    subtitle: "కుటుంబం దగ్గరగా ఉండగా, ప్రశాంతంగా గమ్యానికి చేరండి.",
    rideTitle: "ఎక్కడికి వెళ్లాలి?",
    rideBody: "చోటు పేరు చెప్పండి లేదా కొన్ని పదాలు రాయండి. భారతదేశంలోని దగ్గరి ప్రదేశాలను వెతుకుతాం.",
    destination: "గమ్యం",
    destinationPlaceholder: "చోటు చెప్పండి, ఉదా. గుంటూరు బస్ స్టాండ్",
    findPlace: "చోటు వెతకండి",
    listening: "వింటున్నాను…",
    speakDestination: "గమ్యం చెప్పండి",
    stopListening: "వినడం ఆపండి",
    speechUnavailable: "ఈ బ్రౌజర్‌లో స్వర ఇన్‌పుట్ లేదు. దయచేసి చోటు రాయండి.",
    searching: "దగ్గరి ప్రదేశాలను వెతుకుతున్నాం…",
    noPlaces: "దగ్గరలో సరైన చోటు కనిపించలేదు. దగ్గరి గుర్తు లేదా పట్టణం పేరు ప్రయత్నించండి.",
    searchError: "చోటు వెతకలేకపోయాం. దయచేసి మళ్లీ ప్రయత్నించండి.",
    confirmTitle: "మీరు చెప్పిన చోటు ఇదేనా?",
    yes: "అవును, ఇదే",
    no: "కాదు, మరో చోటు",
    stepOne: "1 · గమ్యం",
    stepTwo: "2 · ప్రయాణం",
    stepThree: "3 · కుటుంబ భద్రత",
    chooseRide: "ఎలా వెళ్లాలనుకుంటున్నారు?",
    auto: "ఆటో",
    bike: "బైక్",
    autoDetail: "పరిచయమైన మూడు చక్రాల ప్రయాణం",
    bikeDetail: "వేగంగా చేరే రెండు చక్రాల ప్రయాణం",
    allowLocation: "సుమారు దూరం, ఖర్చు చూడటానికి మీ స్థానం అనుమతించండి.",
    gettingLocation: "మీ స్థానాన్ని చూస్తున్నాం…",
    locationUnavailable: "స్థానం అందుబాటులో లేదు. కొనసాగవచ్చు; దూరం, ఖర్చుకు GPS అవసరం.",
    estimateTitle: "సుమారు అంచనా",
    distance: "అంచనా దూరం",
    fare: "సుమారు ప్రయాణ ఖర్చు",
    estimateNote: "ఇది సుమారు అంచనా మాత్రమే, ధర కాదు. నిజమైన దూరం, ధరను ప్రయాణ యాప్ నిర్ణయిస్తుంది.",
    reviewTrip: "భద్రతా ప్రయాణాన్ని చూడండి",
    summaryTitle: "కుటుంబ భద్రతతో మీ ప్రయాణం",
    summarySpeech: (vehicle: string, place: string) =>
      `${place}కి ${vehicle} ఖాయం. కుటుంబ భద్రత సందేశం సిద్ధం. బుక్ చేయాలా?`,
    summaryBody: "కుటుంబానికి సందేశం సిద్ధంగా ఉంది. సిద్ధమైనప్పుడు మాత్రమే ప్రయాణ యాప్‌ను ఎంచుకోండి.",
    confirmBook: "అవును, ప్రయాణ యాప్‌లను చూపండి",
    changeRide: "ప్రయాణాన్ని మార్చండి",
    openingApps: "ప్రయాణం ఇటీవలి భద్రతా ప్రయాణాల్లో చేరింది. కొనసాగడానికి యాప్ ఎంచుకోండి.",
    recentTrips: "ఇటీవలి భద్రతా ప్రయాణాలు",
    noTrips: "ఈ పేజీ తెరిచి ఉన్నంతవరకు మీరు ఖాయం చేసిన ప్రయాణాలు ఇక్కడ కనిపిస్తాయి.",
    familyShare: "ప్రయాణ వివరాలను కుటుంబంతో పంచుకోండి",
    shareDone: "ప్రయాణ వివరాలు పంచుకోవడానికి సిద్ధంగా ఉన్నాయి.",
    shareError: "ఇక్కడ పంచుకోలేకపోయాం. దయచేసి మళ్లీ ప్రయత్నించండి.",
    providers: "ప్రయాణ యాప్‌తో కొనసాగండి",
    rapido: "Rapido",
    uber: "Uber",
    ola: "Ola",
    openApp: "తెరవండి",
    sourceAttribution: "ప్రదేశాల సమాచారం OpenStreetMap contributors ద్వారా",
    sosTitle: "ఇప్పుడే సహాయం కావాలా?",
    sosBody: "మీకు నమ్మకమైన వ్యక్తిని ఒక టచ్‌తో పిలవండి.",
    contactName: "కుటుంబ సభ్యుడి పేరు",
    contactPhone: "కుటుంబ సభ్యుడి ఫోన్",
    contactNamePlaceholder: "ఉదా. స్రవణి",
    contactPhonePlaceholder: "+91 ఫోన్ నంబర్",
    savedOnDevice: "అత్యవసర పరిచయం ఈ పరికరంలో మాత్రమే భద్రపరచబడుతుంది.",
    callFamily: "కుటుంబానికి కాల్ చేయండి",
    sendLocation: "ప్రస్తుత స్థాన హెచ్చరిక పంపండి",
    locationMessage: "మీ ఫోన్ పంపడానికి సిద్ధమైన సందేశాన్ని తెరుస్తుంది. ఎప్పుడు పంపాలో మీరు నిర్ణయించండి.",
    preparingLocation: "మీ ప్రస్తుత స్థానాన్ని తీసుకుంటున్నాం…",
    locationReady: "స్థాన హెచ్చరిక సిద్ధం. సందేశ యాప్‌లో నిర్ధారించండి.",
    locationError: "మీ స్థానాన్ని పొందలేకపోయాం. అనుమతులు చూసి మళ్లీ ప్రయత్నించండి.",
    noPhone: "హెచ్చరిక పంపడానికి ముందుగా కుటుంబ ఫోన్ నంబర్ రాయండి.",
    emergencyNote: "తక్షణ ప్రమాదం ఉంటే, మీ స్థానిక అత్యవసర సేవకు కాల్ చేయండి.",
    sosSpeech: "నేను మీతోనే ఉన్నాను. కుటుంబానికి కాల్ చేయండి లేదా ఇప్పుడే మీ స్థానాన్ని పంపండి.",
    destinationSpeech: "ఒక చోటు దొరికింది. మీరు వెళ్లాలనుకున్న చోటు ఇదేనా?",
    vehicleSpeech: "Auto kavala leda Bike kavala?",
    voiceYes: "Yes",
    voiceNo: "No",
    voiceChooseVehicle: "ఆటో లేదా బైక్ అని చెప్పండి.",
    voiceUnsupported: "ఇక్కడ స్వర ఇన్‌పుట్ అందుబాటులో లేదు.",
    via: "ద్వారా",
    locationRequired: "ఈ అంచనాకు స్థానం అవసరం.",
  },
} as const;

export function AmmaSafety({
  language,
  userId,
  command,
  onSpeak,
}: {
  language: Language;
  userId: number;
  command: SafetyCommand | null;
  onSpeak: (text: string) => void;
}) {
  const t = safetyCopy[language];
  const [stage, setStage] = useState<SafetyStage>("destination");
  const [destinationInput, setDestinationInput] = useState("");
  const [places, setPlaces] = useState<SafetyPlace[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<SafetyPlace | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const [vehicle, setVehicle] = useState<RideVehicle | null>(null);
  const [origin, setOrigin] = useState<SafetyCoordinates | null>(null);
  const [locationStatus, setLocationStatus] = useState<"idle" | "loading" | "ready" | "unavailable">(
    "idle",
  );
  const [showRideApps, setShowRideApps] = useState(false);
  const [recentTrips, setRecentTrips] = useState<RecentTrip[]>([]);
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactLoaded, setContactLoaded] = useState(false);
  const [sosStatus, setSosStatus] = useState("");
  const [tripShareStatus, setTripShareStatus] = useState("");
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const sosSectionRef = useRef<HTMLElement | null>(null);
  const lastCommandIdRef = useRef<number | null>(null);

  const searchDestination = useCallback(
    async (query: string) => {
      const cleanQuery = normalizeIndianDestination(query);
      if (!cleanQuery) return;
      setDestinationInput(cleanQuery);
      setSearchError("");
      setPlaces([]);
      setIsSearching(true);
      try {
        const results = await searchIndianPlaces(cleanQuery);
        setPlaces(results);
        if (results.length === 0) setSearchError(t.noPlaces);
      } catch {
        setSearchError(t.searchError);
      } finally {
        setIsSearching(false);
      }
    },
    [t.noPlaces, t.searchError],
  );

  const getCurrentPosition = useCallback(async (): Promise<SafetyCoordinates | null> => {
    if (!navigator.geolocation) {
      setLocationStatus("unavailable");
      return null;
    }
    setLocationStatus("loading");
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coordinates = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          setOrigin(coordinates);
          setLocationStatus("ready");
          resolve(coordinates);
        },
        () => {
          setLocationStatus("unavailable");
          resolve(null);
        },
        { enableHighAccuracy: true, maximumAge: 60_000, timeout: 12_000 },
      );
    });
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`amma_safety_contact_${userId}`);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (typeof parsed === "object" && parsed !== null) {
          const record = parsed as Record<string, unknown>;
          if (typeof record["name"] === "string") setContactName(record["name"]);
          if (typeof record["phone"] === "string") setContactPhone(record["phone"]);
        }
      }
    } catch {
      setContactName("");
      setContactPhone("");
    } finally {
      setContactLoaded(true);
    }
  }, [userId]);

  useEffect(() => {
    if (!contactLoaded) return;
    try {
      const key = `amma_safety_contact_${userId}`;
      if (!contactName.trim() && !contactPhone.trim()) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify({ name: contactName, phone: contactPhone }));
    } catch {
      setSosStatus(t.savedOnDevice);
    }
  }, [contactLoaded, contactName, contactPhone, t.savedOnDevice, userId]);

  useEffect(() => {
    if (!command || command.id === lastCommandIdRef.current) return;
    lastCommandIdRef.current = command.id;
    if (command.focus === "sos") {
      sosSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      onSpeak(t.sosSpeech);
      return;
    }
    const clean = normalizeIndianDestination(command.transcript);
    if (/^(?:auto|bike|ride|travel|safety|vellali)$/i.test(clean)) return;
    void searchDestination(command.transcript);
  }, [command, onSpeak, searchDestination, t.sosSpeech]);

  useEffect(
    () => () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // The browser may already have stopped listening.
      }
    },
    [],
  );

  const estimate: RideEstimate | null =
    origin && selectedPlace && vehicle
      ? createRideEstimate(origin, selectedPlace, vehicle)
      : null;
  const languageVehicle =
    vehicle === "auto" ? t.auto : vehicle === "bike" ? t.bike : "";

  const selectPlace = (place: SafetyPlace) => {
    setSelectedPlace(place);
    setDestinationInput(place.display_name);
    setVehicle(null);
    setShowRideApps(false);
    setStage("confirm");
    onSpeak(t.destinationSpeech);
  };

  const confirmDestination = useCallback(() => {
    setStage("vehicle");
    setVoiceError("");
    onSpeak(t.vehicleSpeech);
    void getCurrentPosition();
  }, [getCurrentPosition, onSpeak, t.vehicleSpeech]);

  const chooseVehicle = useCallback((choice: RideVehicle) => {
    setVehicle(choice);
    setShowRideApps(false);
    setStage("summary");
  }, []);

  const finalizeTrip = useCallback(() => {
    if (!selectedPlace || !vehicle) return;
    const trip = {
      id: Date.now(),
      destination: selectedPlace.display_name,
      vehicle,
      createdAt: new Intl.DateTimeFormat(language === "te-IN" ? "te-IN" : "en-IN", {
        hour: "numeric",
        minute: "2-digit",
      }).format(new Date()),
    };
    setRecentTrips((trips) => [trip, ...trips].slice(0, 5));
    setShowRideApps(true);
    onSpeak(t.summarySpeech(languageVehicle, selectedPlace.display_name.split(",")[0] ?? ""));
  }, [language, languageVehicle, onSpeak, selectedPlace, t, vehicle]);

  const handleVoiceResult = useCallback(
    (phrase: string) => {
      const clean = phrase.toLocaleLowerCase(language === "te-IN" ? "te-IN" : "en-IN").trim();
      setVoiceError("");
      if (stage === "confirm") {
        if (/\b(?:yes|yeah|correct|అవును|అవునండి)\b/u.test(clean) || clean.includes("అవును")) {
          confirmDestination();
        } else if (/\b(?:no|wrong|కాదు)\b/u.test(clean) || clean.includes("కాదు")) {
          setStage("destination");
          setSelectedPlace(null);
          setPlaces([]);
        } else {
          setVoiceError(language === "te-IN" ? "అవును లేదా కాదు అని చెప్పండి." : "Please say yes or no.");
        }
        return;
      }
      if (stage === "vehicle") {
        if (clean.includes("auto") || clean.includes("ఆటో")) chooseVehicle("auto");
        else if (clean.includes("bike") || clean.includes("బైక్")) chooseVehicle("bike");
        else setVoiceError(t.voiceChooseVehicle);
        return;
      }
      if (stage === "summary") {
        if (/\b(?:yes|book|okay|అవును)\b/u.test(clean) || clean.includes("అవును")) finalizeTrip();
        else if (/\b(?:no|change|కాదు)\b/u.test(clean) || clean.includes("కాదు")) {
          setStage("vehicle");
          setShowRideApps(false);
        }
        return;
      }
      setDestinationInput(phrase);
      void searchDestination(phrase);
    },
    [
      confirmDestination,
      chooseVehicle,
      finalizeTrip,
      language,
      searchDestination,
      stage,
      t.voiceChooseVehicle,
    ],
  );

  const toggleSafetyVoice = () => {
    setVoiceError("");
    const speechWindow = window as WindowWithSpeechRecognition;
    const SpeechRecognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceError(t.speechUnavailable);
      return;
    }
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      const result = event.results[event.resultIndex]?.[0]?.transcript;
      if (result) handleVoiceResult(result.trim());
    };
    recognition.onerror = () => {
      setIsListening(false);
      setVoiceError(t.voiceUnsupported);
    };
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceError(t.voiceUnsupported);
    }
  };

  const shareTripDetails = async () => {
    if (!selectedPlace || !vehicle) return;
    setTripShareStatus("");
    const coordinates = origin ?? (await getCurrentPosition());
    const mapLink = coordinates ? createOpenStreetMapLink(coordinates) : "";
    const message = [
      `AMMA Safety · ${languageVehicle} · ${selectedPlace.display_name}`,
      coordinates ? `Live location: ${mapLink}` : "Live location could not be added.",
    ].join("\n");
    try {
      if (navigator.share) {
        await navigator.share({ title: t.title, text: message });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(message);
      } else {
        throw new Error("Sharing is unavailable");
      }
      setTripShareStatus(t.shareDone);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setTripShareStatus(t.shareError);
    }
  };

  const sendLocationAlert = async () => {
    setSosStatus("");
    if (!contactPhone.trim()) {
      setSosStatus(t.noPhone);
      return;
    }
    setSosStatus(t.preparingLocation);
    const coordinates = await getCurrentPosition();
    if (!coordinates) {
      setSosStatus(t.locationError);
      return;
    }
    const locationLink = createOpenStreetMapLink(coordinates);
    const message = `${contactName.trim() || t.contactName}: I need help. My live location is ${locationLink}`;
    const smsLink = `sms:${encodeURIComponent(contactPhone.trim())}?body=${encodeURIComponent(message)}`;
    setSosStatus(t.locationReady);
    window.location.href = smsLink;
  };

  const openRideApp = (href: string) => {
    window.open(href, "_blank", "noopener,noreferrer");
  };

  const activeStep =
    stage === "destination" || stage === "confirm" ? 1 : stage === "vehicle" ? 2 : 3;

  return (
    <section aria-labelledby="safety-heading" className="space-y-6">
      <header className="border-b border-border pb-5">
        <p className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase text-amma-terracotta">
          <ShieldAlert className="size-4" aria-hidden="true" /> {t.title}
        </p>
        <h2 id="safety-heading" className="font-display text-3xl font-semibold sm:text-4xl">
          {t.subtitle}
        </h2>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-6">
          <section aria-labelledby="ride-heading" className="space-y-4">
            <div className="flex flex-wrap gap-2" aria-label={t.title}>
              {[t.stepOne, t.stepTwo, t.stepThree].map((step, index) => (
                <span
                  key={step}
                  className={`inline-flex min-h-9 items-center rounded-full border px-3 text-xs font-semibold ${activeStep === index + 1 ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground"}`}
                  aria-current={activeStep === index + 1 ? "step" : undefined}
                >
                  {step}
                </span>
              ))}
            </div>

            <div>
              <h3 id="ride-heading" className="font-display text-2xl font-semibold">
                {stage === "destination" ? t.rideTitle : stage === "confirm" ? t.confirmTitle : stage === "vehicle" ? t.chooseRide : t.summaryTitle}
              </h3>
              {stage === "destination" && <p className="mt-1 text-sm leading-6 text-muted-foreground">{t.rideBody}</p>}
            </div>

            {stage === "destination" && (
              <form
                className="space-y-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  void searchDestination(destinationInput);
                }}
              >
                <label htmlFor="safety-destination" className="sr-only">
                  {t.destination}
                </label>
                <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
                  <Input
                    id="safety-destination"
                    value={destinationInput}
                    onChange={(event) => setDestinationInput(event.target.value)}
                    placeholder={t.destinationPlaceholder}
                    autoComplete="off"
                    className="h-14 min-w-0 text-base sm:text-lg"
                  />
                  <Button
                    type="button"
                    variant={isListening ? "destructive" : "secondary"}
                    className="min-h-14 px-5 text-base"
                    onClick={toggleSafetyVoice}
                    aria-label={isListening ? t.stopListening : t.speakDestination}
                  >
                    {isListening ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />}
                    <span>{isListening ? t.stopListening : t.speakDestination}</span>
                  </Button>
                  <Button type="submit" disabled={isSearching || !destinationInput.trim()} className="min-h-14 px-5 text-base">
                    <MapPin aria-hidden="true" /> {t.findPlace}
                  </Button>
                </div>
              </form>
            )}

            {(isSearching || voiceError || searchError) && (
              <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status" aria-live="polite">
                {isSearching && <span className="size-2 animate-pulse rounded-full bg-amma-sage" />}
                {isSearching ? t.searching : voiceError || searchError}
              </p>
            )}

            {stage === "destination" && places.length > 0 && (
              <div className="divide-y divide-border border-y border-border">
                {places.map((place) => (
                  <button
                    key={place.place_id}
                    type="button"
                    onClick={() => selectPlace(place)}
                    className="flex min-h-16 w-full items-center gap-3 py-3 text-left transition-colors hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <MapPin className="size-5 shrink-0 text-amma-terracotta" aria-hidden="true" />
                    <span className="min-w-0 flex-1 text-sm font-medium leading-6">{place.display_name}</span>
                    <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}

            {stage === "confirm" && selectedPlace && (
              <div className="space-y-4 border-y border-border py-4">
                <div className="flex items-start gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                    <MapPin className="size-5" aria-hidden="true" />
                  </div>
                  <p className="pt-1 text-base font-semibold leading-6">{selectedPlace.display_name}</p>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Button type="button" className="min-h-14 text-base" onClick={confirmDestination}>
                    <Check aria-hidden="true" /> {t.yes}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-14 text-base"
                    onClick={() => {
                      setStage("destination");
                      setSelectedPlace(null);
                      setPlaces([]);
                    }}
                  >
                    <X aria-hidden="true" /> {t.no}
                  </Button>
                </div>
                <Button type="button" variant="ghost" onClick={toggleSafetyVoice}>
                  {isListening ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />}
                  {isListening ? t.stopListening : t.speakDestination}
                </Button>
              </div>
            )}

            {stage === "vehicle" && selectedPlace && (
              <div className="space-y-4 border-y border-border py-4">
                <p className="flex items-start gap-2 text-sm leading-6 text-muted-foreground">
                  <MapPin className="mt-1 size-4 shrink-0 text-amma-terracotta" aria-hidden="true" />
                  <span>{selectedPlace.display_name}</span>
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Button
                    type="button"
                    variant={vehicle === "auto" ? "default" : "outline"}
                    aria-pressed={vehicle === "auto"}
                    onClick={() => chooseVehicle("auto")}
                    className="h-auto min-h-24 justify-start gap-3 px-4 py-4 text-left"
                  >
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-secondary text-primary">
                      <Navigation className="size-6" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 whitespace-normal">
                      <span className="block text-lg font-semibold">{t.auto}</span>
                      <span className="block text-xs font-normal leading-5 opacity-80">{t.autoDetail}</span>
                    </span>
                  </Button>
                  <Button
                    type="button"
                    variant={vehicle === "bike" ? "default" : "outline"}
                    aria-pressed={vehicle === "bike"}
                    onClick={() => chooseVehicle("bike")}
                    className="h-auto min-h-24 justify-start gap-3 px-4 py-4 text-left"
                  >
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-secondary text-primary">
                      <Bike className="size-6" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 whitespace-normal">
                      <span className="block text-lg font-semibold">{t.bike}</span>
                      <span className="block text-xs font-normal leading-5 opacity-80">{t.bikeDetail}</span>
                    </span>
                  </Button>
                </div>
                <Button type="button" variant="ghost" onClick={toggleSafetyVoice}>
                  {isListening ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />}
                  {isListening ? t.stopListening : t.speakDestination}
                </Button>
                {locationStatus === "loading" && <p className="text-sm text-muted-foreground">{t.gettingLocation}</p>}
                {locationStatus === "unavailable" && <p className="text-sm text-muted-foreground">{t.locationUnavailable}</p>}
                {!origin && locationStatus === "idle" && <p className="text-sm text-muted-foreground">{t.allowLocation}</p>}
                {origin && !vehicle && <p className="text-sm text-muted-foreground">{t.allowLocation}</p>}
              </div>
            )}

            {stage === "summary" && selectedPlace && vehicle && (
              <div className="space-y-4 border-y border-border py-4">
                <div className="flex items-start gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                    {vehicle === "auto" ? <Navigation className="size-5" aria-hidden="true" /> : <Bike className="size-5" aria-hidden="true" />}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold">{languageVehicle} {t.via} {selectedPlace.display_name.split(",")[0]}</p>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{t.summaryBody}</p>
                  </div>
                </div>
                {estimate ? (
                  <div className="grid gap-3 border-y border-border py-3 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-muted-foreground">{t.distance}</p>
                      <p className="mt-1 text-lg font-semibold">{estimate.distanceKm.toFixed(1)} km</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{t.fare}</p>
                      <p className="mt-1 text-lg font-semibold">₹{estimate.fareLowRupees}–₹{estimate.fareHighRupees}</p>
                    </div>
                    <p className="text-xs leading-5 text-muted-foreground sm:col-span-2">{t.estimateNote}</p>
                  </div>
                ) : (
                  <div className="flex items-start gap-2 rounded-md bg-secondary/60 px-3 py-3 text-sm text-muted-foreground">
                    <LocateFixed className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> {t.locationUnavailable}
                  </div>
                )}
                {!showRideApps ? (
                  <div className="space-y-2">
                    <p className="text-sm font-semibold">{t.summarySpeech(languageVehicle, selectedPlace.display_name.split(",")[0] ?? "")}</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <Button type="button" className="min-h-14 text-base" onClick={finalizeTrip}>
                        <Check aria-hidden="true" /> {t.confirmBook}
                      </Button>
                      <Button type="button" variant="outline" className="min-h-14" onClick={() => setStage("vehicle")}>
                        {t.changeRide}
                      </Button>
                    </div>
                    <Button type="button" variant="ghost" onClick={toggleSafetyVoice}>
                      {isListening ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />}
                      {isListening ? t.stopListening : t.speakDestination}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground" role="status">{t.openingApps}</p>
                    <h4 className="text-sm font-semibold">{t.providers}</h4>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {createRideAppLinks(selectedPlace, vehicle).map((link) => (
                        <Button key={link.provider} type="button" variant="outline" className="min-h-12" onClick={() => openRideApp(link.href)}>
                          <ExternalLink aria-hidden="true" /> {link.provider}
                        </Button>
                      ))}
                    </div>
                    <Button type="button" variant="secondary" className="min-h-12" onClick={() => void shareTripDetails()}>
                      <Share2 aria-hidden="true" /> {t.familyShare}
                    </Button>
                    {tripShareStatus && <p className="text-sm text-muted-foreground" role="status">{tripShareStatus}</p>}
                  </div>
                )}
              </div>
            )}

            <p className="text-xs leading-5 text-muted-foreground">
              <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline underline-offset-2">{t.sourceAttribution}</a>
            </p>
          </section>

          <section aria-labelledby="recent-trips-heading" className="border-t border-border pt-5">
            <div className="mb-3 flex items-center gap-2">
              <Clock3 className="size-4 text-amma-terracotta" aria-hidden="true" />
              <h3 id="recent-trips-heading" className="font-semibold">{t.recentTrips}</h3>
              <span className="ml-auto text-xs text-muted-foreground">{recentTrips.length}</span>
            </div>
            {recentTrips.length === 0 ? (
              <p className="border-t border-border py-3 text-sm text-muted-foreground">{t.noTrips}</p>
            ) : (
              <div className="divide-y divide-border border-y border-border">
                {recentTrips.map((trip) => (
                  <div key={trip.id} className="flex min-h-14 items-center gap-3 py-3">
                    <MapPin className="size-4 shrink-0 text-amma-terracotta" aria-hidden="true" />
                    <p className="min-w-0 flex-1 text-sm font-medium leading-5">{trip.destination.split(",")[0]} · {trip.vehicle === "auto" ? t.auto : t.bike}</p>
                    <span className="shrink-0 text-xs text-muted-foreground">{trip.createdAt}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <section
          ref={sosSectionRef}
          aria-labelledby="sos-heading"
          className="rounded-lg border border-amma-terracotta/40 bg-secondary/50 p-4 sm:p-5"
        >
          <div className="mb-4 flex items-start gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-md bg-destructive/10 text-destructive">
              <Siren className="size-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-amma-terracotta">SOS</p>
              <h3 id="sos-heading" className="font-display text-xl font-semibold">{t.sosTitle}</h3>
              <p className="mt-1 text-sm leading-5 text-muted-foreground">{t.sosBody}</p>
            </div>
          </div>

          <div className="space-y-3">
            <label className="block space-y-1.5 text-sm font-medium">
              <span>{t.contactName}</span>
              <Input
                value={contactName}
                onChange={(event) => setContactName(event.target.value)}
                placeholder={t.contactNamePlaceholder}
                autoComplete="name"
                className="h-12 text-base"
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium">
              <span>{t.contactPhone}</span>
              <Input
                type="tel"
                inputMode="tel"
                value={contactPhone}
                onChange={(event) => setContactPhone(event.target.value)}
                placeholder={t.contactPhonePlaceholder}
                autoComplete="tel"
                className="h-12 text-base"
              />
            </label>
            <p className="flex items-center gap-2 text-xs leading-5 text-muted-foreground">
              <Users className="size-3.5 shrink-0" aria-hidden="true" /> {t.savedOnDevice}
            </p>
            <div className="grid gap-2 pt-1">
              <Button
                type="button"
                variant="destructive"
                className="min-h-14 justify-center text-base"
                disabled={!contactPhone.trim()}
                onClick={() => {
                  if (!contactPhone.trim()) {
                    setSosStatus(t.noPhone);
                    return;
                  }
                  window.location.href = `tel:${contactPhone.trim()}`;
                }}
              >
                <Phone aria-hidden="true" /> {t.callFamily}
              </Button>
              <Button type="button" variant="outline" className="min-h-14 text-base" onClick={() => void sendLocationAlert()}>
                <LocateFixed aria-hidden="true" /> {t.sendLocation}
              </Button>
            </div>
            <p className="text-xs leading-5 text-muted-foreground">{t.locationMessage}</p>
            {sosStatus && <p className="text-sm leading-5 text-primary" role="status" aria-live="polite">{sosStatus}</p>}
            <p className="flex items-start gap-2 border-t border-border pt-3 text-xs leading-5 text-muted-foreground">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amma-terracotta" aria-hidden="true" /> {t.emergencyNote}
            </p>
          </div>
        </section>
      </div>
    </section>
  );
}