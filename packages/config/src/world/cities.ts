export type CityRegion =
  | "South Asia"
  | "Gulf"
  | "Europe"
  | "North America"
  | "Asia Pacific"
  | "Africa";

export type MilestoneKind = "promotion" | "startup" | "city-meet" | "publication" | "award";

export interface AlumniCity {
  id: string;
  city: string;
  country: string;
  region: CityRegion;
  lat: number;
  lon: number;
  aligs: number;
  milestone?: {
    kind: MilestoneKind;
    text: string;
    date: string;
  };
}

/** Seed data for the Global AMU Milestone Globe. */
export const ALUMNI_CITIES: AlumniCity[] = [
  {
    id: "aligarh",
    city: "Aligarh",
    country: "India",
    region: "South Asia",
    lat: 27.88,
    lon: 78.08,
    aligs: 18400,
    milestone: { kind: "city-meet", text: "Founder's Day reunion at Bab-e-Syed", date: "2026-11-20" },
  },
  { id: "delhi", city: "Delhi", country: "India", region: "South Asia", lat: 28.61, lon: 77.21, aligs: 9200, milestone: { kind: "promotion", text: "Three Aligs appointed to national policy panels", date: "2026-11-09" } },
  { id: "mumbai", city: "Mumbai", country: "India", region: "South Asia", lat: 19.08, lon: 72.88, aligs: 8600, milestone: { kind: "startup", text: "Alig-founded fintech raises Series B", date: "2026-11-04" } },
  { id: "bengaluru", city: "Bengaluru", country: "India", region: "South Asia", lat: 12.97, lon: 77.59, aligs: 7400, milestone: { kind: "city-meet", text: "ZHCET alumni hackathon mixer", date: "2026-11-14" } },
  { id: "hyderabad", city: "Hyderabad", country: "India", region: "South Asia", lat: 17.38, lon: 78.49, aligs: 5100 },
  { id: "lucknow", city: "Lucknow", country: "India", region: "South Asia", lat: 26.85, lon: 80.95, aligs: 4200, milestone: { kind: "publication", text: "Mushaira anthology published by alumni circle", date: "2026-10-30" } },
  { id: "kolkata", city: "Kolkata", country: "India", region: "South Asia", lat: 22.57, lon: 88.36, aligs: 3100 },
  { id: "chennai", city: "Chennai", country: "India", region: "South Asia", lat: 13.08, lon: 80.27, aligs: 2900 },
  { id: "dubai", city: "Dubai", country: "UAE", region: "Gulf", lat: 25.2, lon: 55.27, aligs: 4800, milestone: { kind: "city-meet", text: "Gulf chapter dinner: 120 Aligs", date: "2026-11-07" } },
  { id: "riyadh", city: "Riyadh", country: "Saudi Arabia", region: "Gulf", lat: 24.71, lon: 46.68, aligs: 3600 },
  { id: "jeddah", city: "Jeddah", country: "Saudi Arabia", region: "Gulf", lat: 21.49, lon: 39.19, aligs: 2400 },
  { id: "doha", city: "Doha", country: "Qatar", region: "Gulf", lat: 25.29, lon: 51.53, aligs: 2100 },
  { id: "kuwait-city", city: "Kuwait City", country: "Kuwait", region: "Gulf", lat: 29.38, lon: 47.99, aligs: 1700 },
  { id: "london", city: "London", country: "United Kingdom", region: "Europe", lat: 51.51, lon: -0.13, aligs: 3900, milestone: { kind: "award", text: "Alig physician elected to Royal College fellowship", date: "2026-10-26" } },
  { id: "manchester", city: "Manchester", country: "United Kingdom", region: "Europe", lat: 53.48, lon: -2.24, aligs: 1400 },
  { id: "berlin", city: "Berlin", country: "Germany", region: "Europe", lat: 52.52, lon: 13.4, aligs: 900 },
  { id: "istanbul", city: "Istanbul", country: "Türkiye", region: "Europe", lat: 41.01, lon: 28.98, aligs: 1100 },
  { id: "toronto", city: "Toronto", country: "Canada", region: "North America", lat: 43.65, lon: -79.38, aligs: 2600, milestone: { kind: "startup", text: "Alig-led health startup opens Toronto office", date: "2026-11-01" } },
  { id: "new-york", city: "New York", country: "United States", region: "North America", lat: 40.71, lon: -74.01, aligs: 3300, milestone: { kind: "promotion", text: "Two Aligs named managing directors on Wall Street", date: "2026-10-22" } },
  { id: "chicago", city: "Chicago", country: "United States", region: "North America", lat: 41.88, lon: -87.63, aligs: 1500 },
  { id: "houston", city: "Houston", country: "United States", region: "North America", lat: 29.76, lon: -95.37, aligs: 1200 },
  { id: "sydney", city: "Sydney", country: "Australia", region: "Asia Pacific", lat: -33.87, lon: 151.21, aligs: 1300 },
  { id: "singapore", city: "Singapore", country: "Singapore", region: "Asia Pacific", lat: 1.35, lon: 103.82, aligs: 1800 },
  { id: "kuala-lumpur", city: "Kuala Lumpur", country: "Malaysia", region: "Asia Pacific", lat: 3.14, lon: 101.69, aligs: 1600 },
  { id: "nairobi", city: "Nairobi", country: "Kenya", region: "Africa", lat: -1.29, lon: 36.82, aligs: 700 },
];

export const REGION_ORDER: CityRegion[] = [
  "South Asia",
  "Gulf",
  "Europe",
  "North America",
  "Asia Pacific",
  "Africa",
];

export const TOTAL_ALIGS = ALUMNI_CITIES.reduce((sum, city) => sum + city.aligs, 0);

export function milestoneLabel(kind: MilestoneKind): string {
  switch (kind) {
    case "promotion":
      return "Promotion";
    case "startup":
      return "Startup";
    case "city-meet":
      return "City meet";
    case "publication":
      return "Publication";
    case "award":
      return "Award";
  }
}
