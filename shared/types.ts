export interface FederationStats {
  affiliatedStyles: string;
  registeredAthletes: string;
  annualEvents: string;
  yearsExcellence: string;
}

export interface Event {
  id: string;
  title: string;
  date: string;
  type: 'Competition' | 'Training' | 'International';
  description: string;
  imageUrl?: string;
  customImageUrl?: string;
  aiGenerated: boolean;
  gradientFrom: string;
  gradientTo: string;
  buttonColor: string;
}

export interface Athlete {
  id: string;
  name: string;
  achievement: string;
  discipline: string;
  imageUrl?: string;
  initials: string;
}

export interface ExecutiveMember {
  id: string;
  name: string;
  position: string;
  organization?: string;
  term: string;
  initials: string;
}

export interface Affiliation {
  id: string;
  name: string;
  type: 'National' | 'Regional' | 'International';
  description?: string;
}

export interface AthleteRanking {
  id: string;
  rank: number;
  name: string;
  age: number;
  category: 'Senior' | 'Junior' | 'Under 21' | 'Cadet';
  division: 'Kumite' | 'Kata';
  weightClass?: string; // For Kumite only
  gender: 'Male' | 'Female';
  points: number;
  club: string;
  region: string;
  lastUpdated: string;
}

export interface Region {
  id: string;
  name: string;
  clubs: string;
  athletes: string;
}

export interface ContactForm {
  firstName: string;
  lastName: string;
  email: string;
  subject: string;
  message: string;
}
