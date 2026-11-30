import { describe, expect, it } from "vitest";

import {
  createOpenStreetMapLink,
  createRideAppLinks,
  createRideEstimate,
  isSafetyCommand,
  normalizeIndianDestination,
  searchIndianPlaces,
} from "@/lib/amma-safety";

describe("AMMA Safety helpers", () => {
  it.each(["auto", "bike", "ride", "vellali", "bus stand", "railway station", "hospital", "help", "emergency"])(
    "recognizes the Safety command %s",
    (command) => {
      expect(isSafetyCommand(command)).toBe(true);
    },
  );

  it("cleans spoken English and Telugu destination prefixes", () => {
    expect(normalizeIndianDestination("Take me to Guntur railway station")).toBe(
      "Guntur railway station",
    );
    expect(normalizeIndianDestination("Nenu Guntur bus stand ki vellali")).toBe(
      "Guntur bus stand",
    );
  });

  it("searches only India and limits place lookup to three results", async () => {
    let capturedUrl = "";
    const fetcher: typeof fetch = async (input) => {
      capturedUrl = String(input);
      return {
        ok: true,
        status: 200,
        json: async () => [
          { place_id: 1, lat: "16.3", lon: "80.4", display_name: "Guntur, Andhra Pradesh" },
        ],
      } as Response;
    };

    const results = await searchIndianPlaces("Nenu Guntur bus stand ki vellali", fetcher);
    const url = new URL(capturedUrl);

    expect(url.origin + url.pathname).toBe("https://nominatim.openstreetmap.org/search");
    expect(url.searchParams.get("countrycodes")).toBe("in");
    expect(url.searchParams.get("format")).toBe("json");
    expect(url.searchParams.get("limit")).toBe("3");
    expect(url.searchParams.get("q")).toBe("Guntur bus stand");
    expect(results[0]?.display_name).toBe("Guntur, Andhra Pradesh");
  });

  it("creates a transparent rough estimate for a ten-kilometre trip", () => {
    const estimate = createRideEstimate(
      { latitude: 0, longitude: 0 },
      { latitude: 0, longitude: 10 / 111.195 },
      "auto",
    );

    expect(estimate.distanceKm).toBeCloseTo(12.5, 1);
    expect(estimate.fareLowRupees).toBe(175);
    expect(estimate.fareHighRupees).toBe(245);
  });

  it("passes the selected destination to ride handoff links and map sharing", () => {
    const place = {
      place_id: 9,
      latitude: 16.3,
      longitude: 80.4,
      display_name: "Guntur Bus Stand, Andhra Pradesh, India",
    };
    const links = createRideAppLinks(place, "auto");

    expect(links.map((link) => link.provider)).toEqual(["Rapido", "Uber", "Ola"]);
    expect(new URL(links[1]?.href ?? "").searchParams.get("dropoff[latitude]")).toBe("16.3");
    expect(new URL(links[2]?.href ?? "").searchParams.get("drop_name")).toBe("Guntur Bus Stand");
    expect(createOpenStreetMapLink(place)).toContain("mlat=16.3&mlon=80.4");
  });
});