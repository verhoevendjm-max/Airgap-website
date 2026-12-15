import { PlaceholderPage } from '@/components/PlaceholderPage';
import { metaFor } from '@/lib/meta';

export const metadata = metaFor('/download');

export default function Page() {
  return (
    <PlaceholderPage
      path="/download"
      gate="Release gate on GO"
      outline={['Official download source', 'Checksum to verify the file', 'Installation on the Vault Phone']}
    />
  );
}
