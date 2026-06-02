export type LngLat = [longitude: number, latitude: number];

export type VesselType =
  | 'CARGO'
  | 'TANKER'
  | 'CONTAINER'
  | 'BULK_CARRIER'
  | 'PASSENGER'
  | 'NAVAL'
  | 'FISHING'
  | 'TUG';

export type VesselStatus =
  | 'UNDERWAY'
  | 'ANCHORED'
  | 'MOORED'
  | 'RESTRICTED'
  | 'ALERT';

type VesselFlag =
  | 'TR' | 'NL' | 'DE' | 'SG' | 'JP'
  | 'IT' | 'FR' | 'GR' | 'RU' | 'PA';

export interface TrajectoryPoint {
  position: LngLat;
  timestamp: number;
  speed: number;
  heading: number;
}

export interface Vessel {
  id: string;
  mmsi: string;
  name: string;
  callSign: string;
  flag: VesselFlag;
  type: VesselType;
  status: VesselStatus;
  length: number;
  beam: number;
  draft: number;
  grossTonnage: number;
  origin: string;
  destination: string;
  eta: string;
  trajectory: TrajectoryPoint[];
  color: [r: number, g: number, b: number];
  hasAlert: boolean;
  alertMessage?: string;
}

export interface VesselLiveState {
  vesselId: string;
  position: LngLat;
  heading: number;
  speed: number;
  timestamp: number;
}
