import { PlaceholderPage } from '@/components/PlaceholderPage';
import { metaFor } from '@/lib/meta';

export const metadata = metaFor('/get-started');

export default function Page() {
  return (
    <PlaceholderPage
      path="/get-started"
      gate="Requirements verified on real devices"
      outline={[
        'Visual: your old phone, your new vault',
        'Check your phone (self-check, runs in your browser)',
        'Set up the Vault Phone: SIM out, airplane mode, radios off',
        'Strongest option: have the radio hardware physically removed by a specialist (camera stays; not possible on every model)',
        'Install and activate',
        'Pair in person',
        'Send your first message',
      ]}
    />
  );
}
