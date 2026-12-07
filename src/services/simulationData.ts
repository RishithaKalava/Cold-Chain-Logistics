import { Container, AlertEvent, TelemetryPoint } from '../types/coldchain';
import { encryptAesGcm, computeHmacSha256 } from './cryptoService';

export const INITIAL_CONTAINERS: Container[] = [
  {
    id: 'CONT-VAC-8021',
    productType: 'mRNA COVID-19 Vaccine (Comirnaty)',
    category: 'vaccine',
    currentTemp: -68.4,
    minSafeTemp: -70.0,
    maxSafeTemp: -20.0,
    targetTemp: -65.0,
    humidity: 28.5,
    minSafeHumidity: 15.0,
    maxSafeHumidity: 45.0,
    location: {
      name: 'North Sea Transit (Waypoint 4)',
      lat: 53.5511,
      lng: 8.5706,
      origin: 'Mainz Bio-Depot, Germany',
      destination: 'Changi Air Cargo Hub, Singapore',
      progressPercent: 42,
    },
    status: 'in_transit',
    sealStatus: 'intact',
    riskLevel: 'nominal',
    batteryLevel: 94,
    reeferHealth: 'optimal',
    lastUpdated: new Date().toLocaleTimeString(),
    unitsStored: 18500,
    batchNumber: 'BN-VAC-2026-X99',
    history: generateInitialHistory(-68.4, -70.0, -20.0, 28),
    customs: {
      originPort: 'Hamburg Gateway (DE-HAM)',
      destinationPort: 'Singapore Changi (SG-SIN)',
      carrier: 'Hapag-Lloyd Reefer Fleet',
      manifestNumber: 'MNF-99420-VAC',
      clearanceStatus: 'pending',
      complianceRating: 'compliant',
    },
    security: {
      containerId: 'CONT-VAC-8021',
      plaintextSnippet: 'ID:CONT-VAC-8021|TEMP:-68.4C|SEAL:INTACT',
      encryptedDataHex: '',
      ivHex: '',
      tagHex: '',
      hmacSignatureHex: '',
      verified: true,
      tampered: false,
      lastVerifiedAt: new Date().toLocaleTimeString(),
    },
  },
  {
    id: 'CONT-INS-4419',
    productType: 'Insulin Glargine (Recombinant)',
    category: 'biologic',
    currentTemp: 4.8,
    minSafeTemp: 2.0,
    maxSafeTemp: 8.0,
    targetTemp: 4.5,
    humidity: 48.0,
    minSafeHumidity: 30.0,
    maxSafeHumidity: 65.0,
    location: {
      name: 'Interstate 70 Cold Corridor',
      lat: 39.7684,
      lng: -86.1581,
      origin: 'Eli Lilly Pharma, Indianapolis, USA',
      destination: 'Rotterdam Europort, Netherlands',
      progressPercent: 68,
    },
    status: 'in_transit',
    sealStatus: 'intact',
    riskLevel: 'nominal',
    batteryLevel: 88,
    reeferHealth: 'cooling',
    lastUpdated: new Date().toLocaleTimeString(),
    unitsStored: 12400,
    batchNumber: 'BN-INS-7721-B04',
    history: generateInitialHistory(4.8, 2.0, 8.0, 48),
    customs: {
      originPort: 'Port of Newark (US-EWR)',
      destinationPort: 'Port of Rotterdam (NL-RTM)',
      carrier: 'Maersk Line Cold Care',
      manifestNumber: 'MNF-81033-INS',
      clearanceStatus: 'pending',
      complianceRating: 'compliant',
    },
    security: {
      containerId: 'CONT-INS-4419',
      plaintextSnippet: 'ID:CONT-INS-4419|TEMP:4.8C|SEAL:INTACT',
      encryptedDataHex: '',
      ivHex: '',
      tagHex: '',
      hmacSignatureHex: '',
      verified: true,
      tampered: false,
      lastVerifiedAt: new Date().toLocaleTimeString(),
    },
  },
  {
    id: 'CONT-BLD-1092',
    productType: 'Fresh Frozen Plasma (Blood Products)',
    category: 'blood',
    currentTemp: -22.3,
    minSafeTemp: -25.0,
    maxSafeTemp: -18.0,
    targetTemp: -22.0,
    humidity: 35.0,
    minSafeHumidity: 20.0,
    maxSafeHumidity: 50.0,
    location: {
      name: 'Channel Tunnel Crossing, Folkestone',
      lat: 51.0850,
      lng: 1.1620,
      origin: 'Swiss Red Cross Center, Zurich',
      destination: 'NHS Blood & Transplant, Bristol, UK',
      progressPercent: 81,
    },
    status: 'in_transit',
    sealStatus: 'intact',
    riskLevel: 'nominal',
    batteryLevel: 79,
    reeferHealth: 'optimal',
    lastUpdated: new Date().toLocaleTimeString(),
    unitsStored: 850,
    batchNumber: 'BN-BLD-8801-R3',
    history: generateInitialHistory(-22.3, -25.0, -18.0, 35),
    customs: {
      originPort: 'Eurotunnel Terminal (FR-CAL)',
      destinationPort: 'Dover UK Border (GB-DOV)',
      carrier: 'DHL LifeConEx Dedicated',
      manifestNumber: 'MNF-44910-BLD',
      clearanceStatus: 'pending',
      complianceRating: 'compliant',
    },
    security: {
      containerId: 'CONT-BLD-1092',
      plaintextSnippet: 'ID:CONT-BLD-1092|TEMP:-22.3C|SEAL:INTACT',
      encryptedDataHex: '',
      ivHex: '',
      tagHex: '',
      hmacSignatureHex: '',
      verified: true,
      tampered: false,
      lastVerifiedAt: new Date().toLocaleTimeString(),
    },
  },
  {
    id: 'CONT-ORG-3108',
    productType: 'Monoclonal Antibodies (Oncology Trial)',
    category: 'biologic',
    currentTemp: 5.4,
    minSafeTemp: 2.0,
    maxSafeTemp: 8.0,
    targetTemp: 5.0,
    humidity: 52.0,
    minSafeHumidity: 30.0,
    maxSafeHumidity: 70.0,
    location: {
      name: 'Pacific Sky Flight Route NH-844',
      lat: 35.7720,
      lng: 140.3929,
      origin: 'Kendall BioLabs, Cambridge, MA',
      destination: 'Tokyo University Hospital, Japan',
      progressPercent: 92,
    },
    status: 'in_transit',
    sealStatus: 'intact',
    riskLevel: 'nominal',
    batteryLevel: 91,
    reeferHealth: 'optimal',
    lastUpdated: new Date().toLocaleTimeString(),
    unitsStored: 3200,
    batchNumber: 'BN-MAB-5021-CLIN',
    history: generateInitialHistory(5.4, 2.0, 8.0, 52),
    customs: {
      originPort: 'Boston Logan (US-BOS)',
      destinationPort: 'Tokyo Narita (JP-NRT)',
      carrier: 'ANA Cargo Pharma Secure',
      manifestNumber: 'MNF-10294-MAB',
      clearanceStatus: 'pending',
      complianceRating: 'compliant',
    },
    security: {
      containerId: 'CONT-ORG-3108',
      plaintextSnippet: 'ID:CONT-ORG-3108|TEMP:5.4C|SEAL:INTACT',
      encryptedDataHex: '',
      ivHex: '',
      tagHex: '',
      hmacSignatureHex: '',
      verified: true,
      tampered: false,
      lastVerifiedAt: new Date().toLocaleTimeString(),
    },
  },
  {
    id: 'CONT-SEA-7734',
    productType: 'Ultra-Frozen Bluefin Tuna (Super-Freeze)',
    category: 'perishable',
    currentTemp: -54.6,
    minSafeTemp: -60.0,
    maxSafeTemp: -50.0,
    targetTemp: -55.0,
    humidity: 20.0,
    minSafeHumidity: 10.0,
    maxSafeHumidity: 35.0,
    location: {
      name: 'Indian Ocean Deep Water Berth',
      lat: -20.1609,
      lng: 57.5012,
      origin: 'Cape Town Cold Storage, South Africa',
      destination: 'Toyosu Wholesale Port, Tokyo, Japan',
      progressPercent: 35,
    },
    status: 'in_transit',
    sealStatus: 'intact',
    riskLevel: 'nominal',
    batteryLevel: 85,
    reeferHealth: 'cooling',
    lastUpdated: new Date().toLocaleTimeString(),
    unitsStored: 4500,
    batchNumber: 'BN-TUNA-901-SUPER',
    history: generateInitialHistory(-54.6, -60.0, -50.0, 20),
    customs: {
      originPort: 'Port of Cape Town (ZA-CPT)',
      destinationPort: 'Port of Yokohama (JP-YOK)',
      carrier: 'Ocean Network Express (ONE)',
      manifestNumber: 'MNF-77341-SEA',
      clearanceStatus: 'pending',
      complianceRating: 'compliant',
    },
    security: {
      containerId: 'CONT-SEA-7734',
      plaintextSnippet: 'ID:CONT-SEA-7734|TEMP:-54.6C|SEAL:INTACT',
      encryptedDataHex: '',
      ivHex: '',
      tagHex: '',
      hmacSignatureHex: '',
      verified: true,
      tampered: false,
      lastVerifiedAt: new Date().toLocaleTimeString(),
    },
  },
];

function generateInitialHistory(
  baseTemp: number,
  minSafe: number,
  maxSafe: number,
  baseHumidity: number
): TelemetryPoint[] {
  const points: TelemetryPoint[] = [];
  const now = Date.now();
  for (let i = 20; i >= 0; i--) {
    const time = new Date(now - i * 60000);
    // Subtle realistic wander within safe bound
    const jitter = (Math.sin(i * 0.4) * 0.4) + ((Math.random() - 0.5) * 0.2);
    const temp = Number((baseTemp + jitter).toFixed(1));
    const hum = Math.max(10, Math.min(90, Math.round(baseHumidity + (Math.cos(i) * 2))));
    const isExcursion = temp < minSafe || temp > maxSafe;

    points.push({
      timestamp: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      temp,
      humidity: hum,
      battery: Math.round(95 - (20 - i) * 0.2),
      isExcursion,
      sealIntact: true,
      locationName: 'Automated GPS Waypoint',
    });
  }
  return points;
}

export const INITIAL_ALERTS: AlertEvent[] = [
  {
    id: 'ALT-1001',
    timestamp: new Date(Date.now() - 15 * 60000).toLocaleTimeString(),
    containerId: 'CONT-INS-4419',
    productType: 'Insulin Glargine (Recombinant)',
    type: 'temp_high',
    severity: 'warning',
    message: 'Brief temperature drift to 7.9°C detected near upper boundary during scheduled defrost cycle.',
    reading: '7.9°C',
    threshold: '2.0°C to 8.0°C',
    recommendedAction: 'Verify secondary compressor auto-switch and log defrost profile for GDP records.',
    acknowledged: true,
  },
  {
    id: 'ALT-1002',
    timestamp: new Date(Date.now() - 4 * 60000).toLocaleTimeString(),
    containerId: 'CONT-VAC-8021',
    productType: 'mRNA COVID-19 Vaccine (Comirnaty)',
    type: 'battery_low',
    severity: 'info',
    message: 'Primary telemetry battery reached 94% on solar-assist reefer unit.',
    reading: '94%',
    threshold: '> 20%',
    recommendedAction: 'Nominal solar trickle charge confirmed; no physical intervention required.',
    acknowledged: false,
  },
];

/**
 * Initializes cryptographic records for all containers using genuine AES-256-GCM and HMAC-SHA256.
 */
export async function initializeContainerCrypto(containers: Container[]): Promise<Container[]> {
  const updated = await Promise.all(
    containers.map(async (c) => {
      const payload = JSON.stringify({
        containerId: c.id,
        product: c.productType,
        batch: c.batchNumber,
        temp: c.currentTemp,
        humidity: c.humidity,
        seal: c.sealStatus,
        origin: c.location.origin,
        dest: c.location.destination,
        timestamp: c.lastUpdated,
      });

      const enc = await encryptAesGcm(payload);
      const hmac = await computeHmacSha256(payload);

      return {
        ...c,
        security: {
          containerId: c.id,
          plaintextSnippet: `ID:${c.id}|TEMP:${c.currentTemp}°C|SEAL:${c.sealStatus.toUpperCase()}`,
          encryptedDataHex: enc.ciphertextHex,
          ivHex: enc.ivHex,
          tagHex: enc.tagHex,
          hmacSignatureHex: hmac,
          verified: true,
          tampered: false,
          lastVerifiedAt: new Date().toLocaleTimeString(),
        },
      };
    })
  );
  return updated;
}
