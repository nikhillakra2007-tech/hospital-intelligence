/**
 * All-India hospital coverage, generated from public/data/states/index.json.
 * Source: OpenStreetMap via Geofabrik India extract, 2026-11-27.
 * (c) OpenStreetMap contributors, ODbL 1.0 - https://www.openstreetmap.org/copyright
 */
export interface IndiaStateInfo {
  name: string;
  slug: string;
  count: number;
}

export interface StateHospital {
  /** Name, or null when the OSM feature is unnamed. */
  n: string | null;
  la: number;
  lo: number;
  /** Bed count tag when present in OSM (rarely populated). */
  b?: string;
}

export interface StateHospitalData {
  state: string;
  source: string;
  extract_date: string;
  attribution: string;
  license: string;
  copyright: string;
  note: string;
  count: number;
  hospitals: StateHospital[];
}

export const INDIA_DATA_EXTRACT_DATE = "2026-11-27";
export const INDIA_DATA_ATTRIBUTION = "© OpenStreetMap contributors";
export const INDIA_DATA_LICENSE = "ODbL 1.0";
export const INDIA_DATA_COPYRIGHT_URL = "https://www.openstreetmap.org/copyright";
export const INDIA_DATA_LICENSE_URL = "https://opendatacommons.org/licenses/odbl/";
export const INDIA_DATA_NOTE =
  "Hospital locations are community-maintained OpenStreetMap data and may be incomplete or stale; they are not verified for emergency availability.";

export const INDIA_STATES: IndiaStateInfo[] = [
  {
    "name": "Andaman & Nicobar",
    "slug": "andaman-and-nicobar",
    "count": 20
  },
  {
    "name": "Andhra Pradesh",
    "slug": "andhra-pradesh",
    "count": 4469
  },
  {
    "name": "Arunachal Pradesh",
    "slug": "arunachal-pradesh",
    "count": 36
  },
  {
    "name": "Assam",
    "slug": "assam",
    "count": 393
  },
  {
    "name": "Bihar",
    "slug": "bihar",
    "count": 804
  },
  {
    "name": "Chandigarh",
    "slug": "chandigarh",
    "count": 76
  },
  {
    "name": "Chhattisgarh",
    "slug": "chhattisgarh",
    "count": 604
  },
  {
    "name": "Dadra and Nagar Haveli and Daman and Diu",
    "slug": "dadra-and-nagar-haveli-and-daman-and-diu",
    "count": 37
  },
  {
    "name": "Delhi",
    "slug": "delhi",
    "count": 655
  },
  {
    "name": "Goa",
    "slug": "goa",
    "count": 189
  },
  {
    "name": "Gujarat",
    "slug": "gujarat",
    "count": 5203
  },
  {
    "name": "Haryana",
    "slug": "haryana",
    "count": 1426
  },
  {
    "name": "Himachal Pradesh",
    "slug": "himachal-pradesh",
    "count": 387
  },
  {
    "name": "Jammu & Kashmir",
    "slug": "jammu-and-kashmir",
    "count": 304
  },
  {
    "name": "Jharkhand",
    "slug": "jharkhand",
    "count": 698
  },
  {
    "name": "Karnataka",
    "slug": "karnataka",
    "count": 3585
  },
  {
    "name": "Kerala",
    "slug": "kerala",
    "count": 5252
  },
  {
    "name": "Ladakh",
    "slug": "ladakh",
    "count": 19
  },
  {
    "name": "Lakshadweep",
    "slug": "lakshadweep",
    "count": 4
  },
  {
    "name": "Madhya Pradesh",
    "slug": "madhya-pradesh",
    "count": 2102
  },
  {
    "name": "Maharashtra",
    "slug": "maharashtra",
    "count": 8183
  },
  {
    "name": "Manipur",
    "slug": "manipur",
    "count": 67
  },
  {
    "name": "Meghalaya",
    "slug": "meghalaya",
    "count": 58
  },
  {
    "name": "Mizoram",
    "slug": "mizoram",
    "count": 50
  },
  {
    "name": "Nagaland",
    "slug": "nagaland",
    "count": 62
  },
  {
    "name": "Odisha",
    "slug": "odisha",
    "count": 1022
  },
  {
    "name": "Puducherry",
    "slug": "puducherry",
    "count": 91
  },
  {
    "name": "Punjab",
    "slug": "punjab",
    "count": 3047
  },
  {
    "name": "Rajasthan",
    "slug": "rajasthan",
    "count": 2811
  },
  {
    "name": "Sikkim",
    "slug": "sikkim",
    "count": 20
  },
  {
    "name": "Tamil Nadu",
    "slug": "tamil-nadu",
    "count": 5819
  },
  {
    "name": "Telangana",
    "slug": "telangana",
    "count": 2897
  },
  {
    "name": "Tripura",
    "slug": "tripura",
    "count": 48
  },
  {
    "name": "Uttar Pradesh",
    "slug": "uttar-pradesh",
    "count": 3586
  },
  {
    "name": "Uttarakhand",
    "slug": "uttarakhand",
    "count": 447
  },
  {
    "name": "West Bengal",
    "slug": "west-bengal",
    "count": 1185
  }
];
