/**
 * The five layers of the Security page anatomy. Every point must match verified app behaviour;
 * `source` points to the evidence in the app documentation and stays out of the page.
 * `range` is the slice of the section's scroll progress (0..1) in which the layer is in focus.
 */
export type Layer = {
  id: string;
  no: string;
  title: string;
  lead: string;
  points: string[];
  status: 'in-app' | 'device';
  statusLabel: string;
  range: [number, number];
  source: string;
};

export const LAYERS: Layer[] = [
  {
    id: 'app-lock',
    no: '01',
    title: 'App Lock',
    lead: 'Your own PIN, or your fingerprint.',
    points: [
      'A PIN of six digits or more, or biometrics.',
      'On every screen, also inside an open chat.',
      'Works even if the phone has no screen lock.',
    ],
    status: 'in-app',
    statusLabel: 'In the app',
    range: [0.1, 0.25],
    source: 'inhoud §2.6, AG-0015, AG-0016',
  },
  {
    id: 'storage',
    no: '02',
    title: 'Protected storage',
    lead: 'Kept on this phone. Nowhere else.',
    points: [
      'Messages and keys live in Android’s Keystore-bound secure storage.',
      'No Android or cloud backup.',
      'No transfer to another phone: a new phone means pairing again.',
    ],
    status: 'in-app',
    statusLabel: 'In the app',
    range: [0.25, 0.4],
    source: 'inhoud §2.5, claim C12',
  },
  {
    id: 'encryption',
    no: '03',
    title: 'Encryption',
    lead: 'Encrypted before it becomes an image.',
    points: [
      'ChaCha20-Poly1305, with keys derived by HKDF-SHA256.',
      'A changed image is rejected; an old one is recognised.',
      'Not yet: forward secrecy. It is in development.',
    ],
    status: 'in-app',
    statusLabel: 'In the app',
    range: [0.4, 0.55],
    source: 'inhoud §2.2, §2.4, AG-0003',
  },
  {
    id: 'isolation',
    no: '04',
    title: 'Network isolation',
    lead: 'No internet permission. By design.',
    points: [
      'The release build asks Android for no network access.',
      'You run the Vault Phone in airplane mode, without a SIM.',
      'The test on a real device is still open.',
    ],
    status: 'device',
    statusLabel: 'Device test pending',
    range: [0.55, 0.7],
    source: 'inhoud §2.1, NET1–NET4',
  },
  {
    id: 'panic-wipe',
    no: '05',
    title: 'Panic wipe',
    lead: 'Clear the app in one action.',
    points: [
      'Erases messages, contacts and keys in the app.',
      'Also from a tile in Android’s quick settings.',
      'Not a forensic wipe: before giving the phone away, also factory-reset it.',
    ],
    status: 'device',
    statusLabel: 'Tile: device test pending',
    range: [0.7, 0.85],
    source: 'inhoud §2.7, AG-0014, AG-0040',
  },
];

/** Progress from which the phone closes again and the outro shows. */
export const OUTRO_START = 0.85;

/** Index of the layer in focus at progress p, or -1. */
export const layerAt = (p: number) => LAYERS.findIndex((l) => p >= l.range[0] && p < l.range[1]);

/** Middle of a layer's range, used to scroll to it. */
export const layerMid = (i: number) => (LAYERS[i].range[0] + LAYERS[i].range[1]) / 2;
