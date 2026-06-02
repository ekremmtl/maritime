import type { LngLat } from '@/types/vessel';

export const RAW_ROUTES: Record<string, LngLat[]> = {

  // Istanbul → Bosphorus → Sea of Marmara → Dardanelles → Aegean → Izmir
  istanbul_izmir: [
    [29.02, 41.02],
    [28.90, 40.85],
    [28.20, 40.72],
    [27.10, 40.48],
    [26.38, 40.18], // Dardanelles
    [26.10, 39.75],
    [26.60, 39.10],
    [27.08, 38.42],
  ],

  izmir_istanbul: [
    [27.08, 38.42],
    [26.60, 39.10],
    [26.10, 39.75],
    [26.38, 40.18], // Dardanelles
    [27.10, 40.48],
    [28.20, 40.72],
    [28.90, 40.85],
    [29.02, 41.02],
  ],

  // Rotterdam → offshore North Sea (avoids Netherlands inland) → Elbe → Hamburg
  rotterdam_hamburg: [
    [4.10, 51.90],
    [3.80, 52.30], // offshore, clear of Dutch coast
    [4.00, 53.10],
    [5.80, 53.55],
    [7.50, 54.00], // German Bight
    [8.50, 54.00], // Elbe estuary
    [9.00, 53.80],
    [9.99, 53.55],
  ],

  hamburg_rotterdam: [
    [9.99, 53.55],
    [9.00, 53.80],
    [8.50, 54.00],
    [7.50, 54.00],
    [5.80, 53.55],
    [4.00, 53.10],
    [3.80, 52.30],
    [4.10, 51.90],
  ],

  // Singapore → South China Sea → Taiwan Strait → East China Sea → Tokyo
  singapore_tokyo: [
    [103.82,  1.26],
    [106.00,  3.50],
    [109.00,  7.00],
    [113.00, 11.00],
    [114.50, 15.50],
    [117.00, 19.50], // west of Luzon, open sea
    [119.50, 23.00], // Taiwan Strait (center)
    [121.50, 26.00], // East China Sea
    [125.00, 29.00],
    [129.00, 32.00],
    [133.50, 34.00],
    [137.00, 35.00],
    [139.69, 35.62],
  ],

  tokyo_singapore: [
    [139.69, 35.62],
    [137.00, 35.00],
    [133.50, 34.00],
    [129.00, 32.00],
    [125.00, 29.00],
    [121.50, 26.00],
    [119.50, 23.00], // Taiwan Strait
    [117.00, 19.50],
    [114.50, 15.50],
    [113.00, 11.00],
    [109.00,  7.00],
    [106.00,  3.50],
    [103.82,  1.26],
  ],

  // Venice → Adriatic Sea (centre channel, avoids Croatian coast shoals) → Dubrovnik
  venice_dubrovnik: [
    [12.35, 45.44],
    [13.20, 44.90],
    [14.80, 44.00],
    [15.90, 43.30],
    [16.80, 42.90],
    [18.06, 42.65],
  ],

  // Marseille → Ligurian Sea → Tyrrhenian (bypasses Corsica/Sardinia west) → Strait of Messina → Ionian → Piraeus
  marseille_piraeus: [
    [ 5.35, 43.30],
    [ 7.80, 43.00], // Ligurian Sea
    [ 9.30, 41.80], // Tyrrhenian (west of Corsica)
    [11.00, 40.00], // Tyrrhenian (offshore Sardinia east side)
    [13.20, 39.50], // Tyrrhenian (north of Sicily strait)
    [15.55, 38.20], // Strait of Messina
    [17.50, 37.20], // Ionian Sea
    [20.50, 36.80],
    [22.50, 37.20],
    [23.64, 37.94],
  ],

  // Novorossiysk → Black Sea → Bosphorus → Istanbul
  novorossiysk_istanbul: [
    [37.80, 44.72],
    [35.00, 43.50],
    [32.00, 42.50],
    [30.00, 41.80],
    [29.02, 41.02],
  ],

  // Piraeus → Aegean Sea (east coast of mainland Greece, avoids land) → Thessaloniki
  piraeus_thessaloniki: [
    [23.64, 37.94],
    [24.10, 38.30], // Saronic Gulf (east)
    [24.50, 38.90], // Aegean (east of Euboea island)
    [24.70, 39.70], // Aegean (north)
    [24.30, 40.20], // North Aegean
    [23.50, 40.50], // Thermaic Gulf entrance
    [22.94, 40.64],
  ],

};

export const VESSEL_ROUTE: Record<string, keyof typeof RAW_ROUTES> = {
  vessel_001: 'istanbul_izmir',
  vessel_002: 'izmir_istanbul',
  vessel_003: 'rotterdam_hamburg',
  vessel_004: 'hamburg_rotterdam',
  vessel_005: 'singapore_tokyo',
  vessel_006: 'tokyo_singapore',
  vessel_007: 'venice_dubrovnik',
  vessel_008: 'marseille_piraeus',
  vessel_009: 'novorossiysk_istanbul',
  vessel_010: 'piraeus_thessaloniki',
};
