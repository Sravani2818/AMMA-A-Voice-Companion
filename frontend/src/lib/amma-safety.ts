export interface SafetyCoordinates {
  latitude: number;
  longitude: number;
}

export interface SafetyPlace extends SafetyCoordinates {
  place_id: number;
  display_name: string;
  type?: string;
}

export type RideVehicle = "auto" | "bike";

export interface RideEstimate {
  distanceKm: number;
  fareLowRupees: number;
  fareHighRupees: number;
}

export interface RideAppLink {
  provider: "Rapido" | "Uber" | "Ola";
  href: string;
}

export function isSafetyCommand(transcript: string): boolean {
  const phrase = transcript.toLocaleLowerCase("en-IN");
  const englishCommand = /\b(?:auto|bike|ride|travel|safety|vellali|bus\s+stand|railway\s+station|hospital|help|emergency)\b/i;
  const teluguCommand = /(?:వెళ్ళాలి|వెళ్లాలి|ఆటో|బైక్|సహాయం|అత్యవసర)/u;
  return englishCommand.test(phrase) || teluguCommand.test(phrase);
}

export function normalizeIndianDestination(transcript: string): string {
  return transcript
    .trim()
    .replace(/^(?:nenu\s+)?(?:take me to|i want to go to|i need to go to|go to)\s+/i, "")
    .replace(/^(?:(?:i want|book me|take)\s+)?(?:an?\s+)?(?:auto|bike|ride)(?:\s+to)?\s+/i, "")
    .replace(/^(?:nenu\s+)?/i, "")
    .replace(/\s+(?:ki\s+)?(?:vellali|veLLali|వెళ్ళాలి|వెళ్లాలి)\.?$/iu, "")
    .replace(/[?!.,]+$/g, "")
    .trim();
}

export async function searchIndianPlaces(
  query: string,
  fetcher: typeof fetch = fetch,
): Promise<SafetyPlace[]> {
  const cleanQuery = normalizeIndianDestination(query);
  if (!cleanQuery) return [];

  const params = new URLSearchParams({
    format: "json",
    countrycodes: "in",
    limit: "3",
    q: cleanQuery,
  });
  const response = await fetcher(`https://nominatim.openstreetmap.org/search?${params}`, {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error(`Place search failed (${response.status})`);

  const results: unknown = await response.json();
  if (!Array.isArray(results)) return [];

  return results.flatMap((item): SafetyPlace[] => {
    if (typeof item !== "object" || item === null) return [];
    const record = item as Record<string, unknown>;
    const latitude = Number(record["lat"]);
    const longitude = Number(record["lon"]);
    const placeId = Number(record["place_id"]);
    const displayName = record["display_name"];
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !Number.isFinite(placeId)) {
      return [];
    }
    if (typeof displayName !== "string" || displayName.length === 0) return [];
    const place: SafetyPlace = {
      place_id: placeId,
      latitude,
      longitude,
      display_name: displayName,
    };
    if (typeof record["type"] === "string") place.type = record["type"];
    return [place];
  });
}

function haversineDistanceKm(origin: SafetyCoordinates, destination: SafetyCoordinates): number {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = radians(destination.latitude - origin.latitude);
  const longitudeDelta = radians(destination.longitude - origin.longitude);
  const originLatitude = radians(origin.latitude);
  const destinationLatitude = radians(destination.latitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(originLatitude) *
      Math.cos(destinationLatitude) *
      Math.sin(longitudeDelta / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

export function createRideEstimate(
  origin: SafetyCoordinates,
  destination: SafetyCoordinates,
  vehicle: RideVehicle,
): RideEstimate {
  const distanceKm = Math.max(0.5, haversineDistanceKm(origin, destination) * 1.25);
  const baseFare = vehicle === "auto" ? 35 : 20;
  const farePerKm = vehicle === "auto" ? 14 : 8.5;
  return {
    distanceKm,
    fareLowRupees: Math.round(baseFare + distanceKm * farePerKm * 0.8),
    fareHighRupees: Math.round(baseFare + distanceKm * farePerKm * 1.2),
  };
}

export function createRideAppLinks(
  place: SafetyPlace,
  vehicle: RideVehicle,
): RideAppLink[] {
  const latitude = String(place.latitude);
  const longitude = String(place.longitude);
  const destination = place.display_name.split(",")[0] ?? place.display_name;
  const uberParams = new URLSearchParams({
    action: "setPickup",
    pickup: "my_location",
    "dropoff[latitude]": latitude,
    "dropoff[longitude]": longitude,
    "dropoff[nickname]": destination,
    "dropoff[formatted_address]": place.display_name,
  });
  const olaParams = new URLSearchParams({
    drop_lat: latitude,
    drop_lng: longitude,
    drop_name: destination,
    category: vehicle,
  });
  const rapidoParams = new URLSearchParams({
    drop_lat: latitude,
    drop_lng: longitude,
    drop_name: destination,
    vehicle_type: vehicle,
  });

  return [
    { provider: "Rapido", href: `https://rapido.bike/Home?lan=en&${rapidoParams}` },
    { provider: "Uber", href: `https://m.uber.com/ul/?${uberParams}` },
    { provider: "Ola", href: `https://book.olacabs.com/?${olaParams}` },
  ];
}

export function createOpenStreetMapLink(coordinates: SafetyCoordinates): string {
  const { latitude, longitude } = coordinates;
  return `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`;
}