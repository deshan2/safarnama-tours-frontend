export type ExploreRegion =
  | "asia"
  | "europe"
  | "middleEast"
  | "africa"
  | "americas";

export type ExploreTripType =
  | "beach"
  | "adventure"
  | "cultural"
  | "honeymoon"
  | "family";

export type ExploreSeason =
  | "winter"
  | "spring"
  | "summer"
  | "autumn";

export type DestinationVisaCategory =
  | "easy-visa"
  | "visa-required"
  | "visa-assistance";

export type DestinationLocaleContent = {
  name: string;
  country: string;
  tagline: string;
  description: string;
};

export type Destination = {
  id: string;
  slug: string;
  region: ExploreRegion;
  countryCode: string;
  image: string;
  imageAlt: {
    en: string;
    ur: string;
    ar: string;
  };
  priceFromPKR: number;
  tripTypes: ExploreTripType[];
  bestSeasons: ExploreSeason[];
  visaCategory: DestinationVisaCategory;
  coordinates: {
    lat: number;
    lng: number;
  };
  featured: boolean;
  content: {
    en: DestinationLocaleContent;
    ur: DestinationLocaleContent;
    ar: DestinationLocaleContent;
  };
};
