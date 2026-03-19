export enum IncidentType {
  FIRE = 'fire',
  CRASH = 'crash',
  TRAIN = 'train',
  AIRCRAFT = 'aircraft',
  FLOOD = 'flood',
  COLLAPSE = 'collapse',
  CHEMICAL = 'chemical',
  STORM = 'storm',
  MULTI = 'multi',
  LOGGING = 'logging',
  GAS_STATION = 'gasstation',
  DOCK = 'dock',
}

export interface Incident {
  id: IncidentType;
  ico: string;
  name: string;
  prompt: string;
}

export interface Scene {
  number: number;
  title: string;
  act: number;
  phase: string;
  cats?: string[];
  cam?: string;
  hook: boolean;
  peak: boolean;
}

export interface DisasterDNA {
  type: string;
  terrain: string;
  atmosphere: string;
  tone: string;
  vehicle: string;
  pool: string[];
}

export interface Episode {
  id: string;
  title: string;
  description: string;
  intensity: number;
  atmosphere: string;
  vehicle: string;
  incidentId: IncidentType;
  scenes: Scene[];
  dna: DisasterDNA | null;
  savedAt: string;
}

export interface Module {
  num: string;
  name: string;
  tag: string;
  desc: string;
  content: string;
}
