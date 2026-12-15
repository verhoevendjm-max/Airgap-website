import { PlaceholderPage } from '@/components/PlaceholderPage';
import { metaFor } from '@/lib/meta';

export const metadata = metaFor('/legal');

export default function Page() {
  return (
    <PlaceholderPage
      path="/legal"
      gate="Legal review"
      outline={['Privacy policy', 'Terms', 'Refunds', 'Consumer information', 'Cookies: none for tracking']}
    />
  );
}
