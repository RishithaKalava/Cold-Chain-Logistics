export type RiskLevel = 'nominal' | 'warning' | 'critical';
export type SealStatus = 'intact' | 'tampered';
export type ShipmentStatus = 'in_transit' | 'customs_hold' | 'cleared' | 'delayed' | 'delivered';
export type ReeferHealth = 'optimal' | 'cooling' | 'defrost' | 'malfunction';

export interface TelemetryPoint {
  timestamp: string; // ISO string or HH:mm:ss
  temp: number;
  humidity: number;
  battery: number;
  isExcursion: boolean;
  sealIntact: boolean;
  locationName: string;
}

export interface ContainerLocation {
  name: string;
  lat: number;
  lng: number;
  origin: string;
  destination: string;
  progressPercent: number;
}

export interface CustomsData {
  originPort: string;
  destinationPort: string;
  carrier: string;
  manifestNumber: string;
  clearanceStatus: 'pending' | 'cleared' | 'quarantined';
  officerNotes?: string;
  complianceRating: 'compliant' | 'review_required' | 'rejected';
}

export interface SecurityRecord {
  containerId: string;
  plaintextSnippet: string;
  encryptedDataHex: string;
  ivHex: string;
  tagHex: string;
  hmacSignatureHex: string;
  verified: boolean;
  tampered: boolean;
  lastVerifiedAt: string;
}

export interface Container {
  id: string;
  productType: string;
  category: 'vaccine' | 'biologic' | 'blood' | 'perishable' | 'specimen';
  currentTemp: number;
  minSafeTemp: number;
  maxSafeTemp: number;
  humidity: number;
  minSafeHumidity: number;
  maxSafeHumidity: number;
  location: ContainerLocation;
  status: ShipmentStatus;
  sealStatus: SealStatus;
  riskLevel: RiskLevel;
  batteryLevel: number;
  reeferHealth: ReeferHealth;
  lastUpdated: string;
  history: TelemetryPoint[];
  customs: CustomsData;
  security: SecurityRecord;
  targetTemp: number;
  unitsStored: number;
  batchNumber: string;
}

export interface AlertEvent {
  id: string;
  timestamp: string;
  containerId: string;
  productType: string;
  type: 'temp_high' | 'temp_low' | 'seal_breach' | 'delayed' | 'battery_low' | 'tamper_detected';
  severity: 'critical' | 'warning' | 'info';
  message: string;
  reading: string;
  threshold: string;
  recommendedAction: string;
  acknowledged: boolean;
}

export interface CustomsToken {
  token: string;
  officerName: string;
  badgeNumber: string;
  port: string;
  issuedAt: number; // ms timestamp
  expiresAt: number; // ms timestamp
  durationSeconds: number;
  isValid: boolean;
}

export interface CustomsSummaryItem {
  containerId: string;
  productType: string;
  category: string;
  originPort: string;
  destinationPort: string;
  currentTemp: number;
  temperatureSafe: boolean;
  sealIntact: boolean;
  clearanceStatus: 'pending' | 'cleared' | 'quarantined';
  riskLevel: RiskLevel;
  lastVerifiedTime: string;
}
