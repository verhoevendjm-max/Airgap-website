import { PlaceholderPage } from '@/components/PlaceholderPage';
import { metaFor } from '@/lib/meta';

export const metadata = metaFor('/use-cases');

export default function Page() {
  return (
    <PlaceholderPage
      path="/use-cases"
      gate="Scenarios limited to current suitability"
      outline={[
        'Access codes and passwords between two people',
        'Business details before they are public',
        'Private updates',
        'Security professionals testing the concept',
      ]}
    />
  );
}
