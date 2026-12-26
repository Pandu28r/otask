'use client';

import { Icon } from '@/components/icon';
import { PageMessage } from '@/components/page-message';
import { Button } from '@/components/ui/button';

export default function ErrorPage() {
  return (
    <PageMessage image="load-error" title="Halaman gagal dimuat" text="Periksa koneksi internet, lalu muat ulang.">
      <Button variant="outline" onClick={() => window.location.reload()}><Icon name="refresh" />Muat ulang</Button>
    </PageMessage>
  );
}
