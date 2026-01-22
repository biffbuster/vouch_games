/**
 * Tracked Ethos addresses for the Clout Cup leaderboard
 * These addresses are monitored for reputation activity
 */

export interface TrackedProfile {
  address: string;
  name: string;
  handle: string;
}

// Notable Ethos profiles to track
// These are real Ethos profiles with credibility scores
export const TRACKED_PROFILES: TrackedProfile[] = [
  {
    address: '0x1477De2476C609e91624E8CC4Df6BBB8407EAAa2',
    name: 'Cici',
    handle: '@cici',
  },
  {
    address: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
    name: 'vitalik.eth',
    handle: '@VitalikButerin',
  },
];

// Get all tracked addresses
export function getTrackedAddresses(): string[] {
  return TRACKED_PROFILES.map((p) => p.address);
}

// Get profile info by address
export function getProfileByAddress(address: string): TrackedProfile | undefined {
  return TRACKED_PROFILES.find(
    (p) => p.address.toLowerCase() === address.toLowerCase()
  );
}
