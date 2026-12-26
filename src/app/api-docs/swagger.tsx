'use client';

import { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import 'swagger-ui-react/swagger-ui.css';

// The session cookie is sent by itself, so there is nothing to fill in under "Authorize"
const PLUGINS = [{ wrapComponents: { authorizeBtn: () => () => null, authorizeOperationBtn: () => () => null } }];

/**
 * Swagger UI gets a React root of its own. Its components still use old React methods, and inside
 * our tree the strict mode of `npm run dev` reports each of them as an error. Our own code stays strict.
 * Loading it in an effect also keeps it off the server, where it cannot run.
 */
export function Swagger() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = host.current!.appendChild(document.createElement('div'));
    const root = createRoot(box);
    let gone = false;
    root.render(<p role="status" className="p-8 text-center">Memuat dokumentasi…</p>);
    import('swagger-ui-react').then(
      ({ default: SwaggerUI }) => {
        if (!gone) root.render(<SwaggerUI url="/api/openapi" plugins={PLUGINS} tryItOutEnabled docExpansion="list" defaultModelsExpandDepth={-1} />);
      },
      () => {
        if (!gone) root.render(<p role="alert" className="p-8 text-center">Dokumentasi gagal dimuat. Muat ulang halaman ini.</p>);
      },
    );
    return () => {
      gone = true;
      box.remove();
      // React does not allow removing a root while it is still rendering the page around it
      setTimeout(() => root.unmount());
    };
  }, []);

  return <div ref={host} />;
}
