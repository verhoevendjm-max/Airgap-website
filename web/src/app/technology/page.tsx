import { PlaceholderPage } from '@/components/PlaceholderPage';
import { metaFor } from '@/lib/meta';

export const metadata = metaFor('/technology');

export default function Page() {
  return (
    <PlaceholderPage
      path="/technology"
      gate="Claims verified against the app"
      outline={[
        'Vault Phone and online phone: who does what',
        'From text to encrypted image and back',
        'Why a camera, not a cable or radio',
        'What the online phone can and cannot see',
      ]}
    />
  );
}
