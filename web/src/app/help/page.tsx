import { PlaceholderPage } from '@/components/PlaceholderPage';
import { metaFor } from '@/lib/meta';

export const metadata = metaFor('/help');

export default function Page() {
  return (
    <PlaceholderPage
      path="/help"
      gate="Answers checked against the app"
      outline={['Installation', 'Activation', 'Pairing in person', 'Lost phone, forgotten PIN', 'Support contact']}
    />
  );
}
