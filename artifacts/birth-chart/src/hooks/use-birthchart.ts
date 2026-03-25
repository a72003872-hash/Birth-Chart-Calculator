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
  month: z.string().min(1, "Month is required"),
  day: z.string().min(1, "Day is required"),
  year: z.string().regex(/^\d{4}$/, "Valid 4-digit year is required"),
  hour: z.string().min(1, "Hour is required"),
  minute: z.string().min(1, "Minute is required"),
  ampm: z.enum(["AM", "PM"]),
});

export type BirthChartFormData = z.infer<typeof birthChartFormSchema>;

// Helper to format date and time
const formatDateTime = (data: BirthChartFormData) => {
  const paddedMonth = data.month.padStart(2, "0");
  const paddedDay = data.day.padStart(2, "0");
  const date = `${data.year}-${paddedMonth}-${paddedDay}`;

  let hourNum = parseInt(data.hour, 10);
  if (data.ampm === "PM" && hourNum < 12) hourNum += 12;
  if (data.ampm === "AM" && hourNum === 12) hourNum = 0;
  
  const paddedHour = hourNum.toString().padStart(2, "0");
  const paddedMinute = data.minute.padStart(2, "0");
  const time = `${paddedHour}:${paddedMinute}`;

  return { date, time };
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
