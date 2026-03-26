import { useMutation } from "@tanstack/react-query";
import { z } from "zod";

// --- Types adapted from API schemas ---
export interface GeocodeRequest {
  city: string;
}

export interface GeocodeResponse {
  city: string;
  lat: number;
  lon: number;
  displayName: string;
}

export interface BirthChartRequest {
  name: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  lat: number;
  lon: number;
  city?: string;
}

export interface PlanetSign {
  sign: string;
  degree: number;
  symbol: string;
  element: "Fire" | "Earth" | "Air" | "Water";
  modality: "Cardinal" | "Fixed" | "Mutable";
  interpretation: string;
}

export interface PlanetPosition {
  name: string;
  symbol: string;
  eclipticLongitude: number;
}

export interface ChartData {
  planets: PlanetPosition[];
  ascendantDegree: number;
}

export interface BirthChartResponse {
  name: string;
  sun: PlanetSign;
  moon: PlanetSign;
  rising: PlanetSign;
  chartData?: ChartData;
}

// Form Schema Definition
export const birthChartFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  city: z.string().min(1, "City is required"),
  // Pre-geocoded coordinates — populated when user picks from autocomplete
  lat: z.number().optional(),
  lon: z.number().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Time must be in HH:MM format"),
});

export type BirthChartFormData = z.infer<typeof birthChartFormSchema>;

// Helper to format date and time (already formatted)
const formatDateTime = (data: BirthChartFormData) => {
  return { date: data.date, time: data.time };
};

// --- API Error Parsing Helper ---
async function fetchWithHandling(url: string, options: RequestInit) {
  const response = await fetch(url, options);
  if (!response.ok) {
    let errorMessage = "An error occurred";
    try {
      const errData = await response.json();
      errorMessage = errData.message || errData.error || errorMessage;
    } catch {
      errorMessage = `Server error: ${response.status}`;
    }
    throw new Error(errorMessage);
  }
  return response.json();
}

// --- Composed Mutation Hook ---
// Performs geocoding first, then calculation
export function useCalculateChart() {
  return useMutation({
    mutationFn: async (formData: BirthChartFormData): Promise<BirthChartResponse> => {
      let lat: number;
      let lon: number;
      let cityDisplay: string = formData.city;

      // 1. Use pre-geocoded coordinates if the user picked from autocomplete
      if (formData.lat != null && formData.lon != null) {
        lat = formData.lat;
        lon = formData.lon;
      } else {
        // Otherwise geocode via backend
        const geocodeRes = await fetchWithHandling("/api/birthchart/geocode", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ city: formData.city }),
        }) as GeocodeResponse;

        if (!geocodeRes.lat || !geocodeRes.lon) {
          throw new Error("City not found. Try a different spelling.");
        }

        lat = geocodeRes.lat;
        lon = geocodeRes.lon;
        cityDisplay = geocodeRes.displayName;
      }

      // 2. Format Dates
      const { date, time } = formatDateTime(formData);

      // 3. Calculate Chart
      const calcPayload: BirthChartRequest = {
        name: formData.name,
        date,
        time,
        lat,
        lon,
        city: cityDisplay,
      };

      const calcRes = await fetchWithHandling("/api/birthchart/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(calcPayload),
      }) as BirthChartResponse;

      return calcRes;
    },
  });
}
