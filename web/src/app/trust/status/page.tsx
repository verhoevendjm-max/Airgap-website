import { PlaceholderPage } from '@/components/PlaceholderPage';
import { metaFor } from '@/lib/meta';

export const metadata = metaFor('/trust/status');

export default function Page() {
  return (
    <PlaceholderPage
      path="/trust/status"
      crumbs={[
        { path: '/', label: 'Home' },
        { path: '/trust', label: 'Trust Center' },
      ]}
      gate="Licence server in production"
      outline={['Licence and activation server', 'Website', 'Note: sending messages needs no server']}
    />
  );
}
