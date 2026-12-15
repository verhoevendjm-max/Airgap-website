import { PlaceholderPage } from '@/components/PlaceholderPage';
import { metaFor } from '@/lib/meta';

export const metadata = metaFor('/trust/changelog');

export default function Page() {
  return (
    <PlaceholderPage
      path="/trust/changelog"
      crumbs={[
        { path: '/', label: 'Home' },
        { path: '/trust', label: 'Trust Center' },
      ]}
      gate="First public build"
      outline={['Versioned, dated entries for app and website']}
    />
  );
}
