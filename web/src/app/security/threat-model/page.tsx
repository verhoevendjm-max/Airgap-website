import { PlaceholderPage } from '@/components/PlaceholderPage';
import { metaFor } from '@/lib/meta';

export const metadata = metaFor('/security/threat-model');

export default function Page() {
  return (
    <PlaceholderPage
      path="/security/threat-model"
      crumbs={[
        { path: '/', label: 'Home' },
        { path: '/security', label: 'Security' },
      ]}
      gate="Claims verified against the app"
      outline={[
        'Delivery app and cloud',
        'Compromised online phone',
        'Stolen Vault Phone, locked and unlocked',
        'Camera, malware, rooted devices',
        'Pairing not done in person',
        'High-threat users: not yet supported',
      ]}
    />
  );
}
