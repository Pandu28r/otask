import { Icon } from '@/components/icon';
import { PageMessage } from '@/components/page-message';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export const metadata = { title: 'Halaman tidak ditemukan' };

export default function NotFound() {
  return (
    <PageMessage image="not-found" title="Halaman tidak ditemukan" text="Alamatnya salah, atau kamu tidak punya akses.">
      <Button asChild variant="outline"><Link href="/dashboard"><Icon name="back" />Ke dashboard</Link></Button>
    </PageMessage>
  );
}
