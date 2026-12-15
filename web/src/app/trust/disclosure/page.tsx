import { PlaceholderPage } from '@/components/PlaceholderPage';
import { metaFor } from '@/lib/meta';

export const metadata = metaFor('/trust/disclosure');

export default function Page() {
  return (
    <PlaceholderPage
      path="/trust/disclosure"
      crumbs={[
        { path: '/', label: 'Home' },
        { path: '/trust', label: 'Trust Center' },
      ]}
      gate="security@ address and scope confirmed"
      outline={['How to report', 'Scope', 'Response times we can keep', 'Safe harbour (legal review)']}
    />
  );
}
