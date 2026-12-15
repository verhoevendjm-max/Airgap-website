import { PlaceholderPage } from '@/components/PlaceholderPage';
import { metaFor } from '@/lib/meta';

export const metadata = metaFor('/trust');

export default function Page() {
  return (
    <PlaceholderPage
      path="/trust"
      gate="Disclosure address and release history available"
      outline={[
        'Current status and release gates',
        'Audits: none yet, published here when they exist',
        'Responsible disclosure',
        'Changelog and release history',
        'System status',
      ]}
    />
  );
}
