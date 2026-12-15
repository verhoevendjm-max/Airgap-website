/** Content for the "How it works" illustrations on the home page. Illustrations, not app screenshots. */

export const PAIR_CODE = '48109 32276';

export type PairScreen =
  | { kind: 'start'; text: string }
  | { kind: 'qr'; seed: string; label: string }
  | { kind: 'scan'; seed: string; label: string }
  | { kind: 'code'; code: string }
  | { kind: 'paired' };

export const PAIRING_STEPS: Array<{ title: string; caption: string; a: PairScreen; b: PairScreen }> = [
  {
    title: 'Side by side',
    caption: 'Both Vault Phones are offline, in the same room.',
    a: { kind: 'start', text: 'Start pairing' },
    b: { kind: 'start', text: 'Join pairing' },
  },
  {
    title: 'Scan 1',
    caption: 'Phone B scans the first code on phone A.',
    a: { kind: 'qr', seed: 'pair-1', label: '1 of 3' },
    b: { kind: 'scan', seed: 'pair-1', label: 'Scanning' },
  },
  {
    title: 'Scan 2',
    caption: 'Phone A scans the answer on phone B.',
    a: { kind: 'scan', seed: 'pair-2', label: 'Scanning' },
    b: { kind: 'qr', seed: 'pair-2', label: '2 of 3' },
  },
  {
    title: 'Scan 3',
    caption: 'Phone B scans the last code on phone A.',
    a: { kind: 'qr', seed: 'pair-3', label: '3 of 3' },
    b: { kind: 'scan', seed: 'pair-3', label: 'Scanning' },
  },
  {
    title: 'Compare',
    caption: 'Both show the same ten digits. Read them aloud, together.',
    a: { kind: 'code', code: PAIR_CODE },
    b: { kind: 'code', code: PAIR_CODE },
  },
  {
    title: 'Paired',
    caption: 'The codes match. This pairing is unique to these two phones.',
    a: { kind: 'paired' },
    b: { kind: 'paired' },
  },
];

export type Slot = 'offA' | 'onA' | 'onB' | 'offB';

export const SEND_STEPS: Array<{ title: string; caption: string; focus: Slot[] }> = [
  { title: 'Write', caption: 'Vault A: write the message, offline.', focus: ['offA'] },
  { title: 'Encrypt', caption: 'Vault A encrypts it and shows it as an image.', focus: ['offA'] },
  {
    title: 'Camera',
    caption: 'Courier A opens its normal camera. No AIR/GAP app needed there.',
    focus: ['offA', 'onA'],
  },
  { title: 'Photo', caption: 'It takes a photo. It does not scan or decode it.', focus: ['onA'] },
  { title: 'Captured', caption: 'The photo of the encrypted image is on Courier A.', focus: ['onA'] },
  { title: 'Send', caption: 'Only the photo travels online, from Courier A to Courier B.', focus: ['onA', 'onB'] },
  {
    title: 'Your choice of app',
    caption: 'Apps that send photos can carry it, if the image arrives sharp enough to scan.',
    focus: ['onB'],
  },
  { title: 'Scan', caption: 'Vault B scans the photo on the screen of Courier B.', focus: ['onB', 'offB'] },
  { title: 'Read', caption: 'Vault B decrypts it. Hello, readable again, only here.', focus: ['offB'] },
];

export const SERVICES = ['WhatsApp', 'Signal', 'Telegram', 'Messenger', 'Email', 'MMS'];

export const MESSAGE = 'Hello';
