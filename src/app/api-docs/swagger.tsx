'use client';

import dynamic from 'next/dynamic';
import 'swagger-ui-react/swagger-ui.css';

// Swagger UI only works in a browser
const SwaggerUI = dynamic(() => import('swagger-ui-react'), { ssr: false, loading: () => <p role="status" className="p-8 text-center">Memuat dokumentasi…</p> });

// The session cookie is sent by itself, so there is nothing to fill in under "Authorize"
const PLUGINS = [{ wrapComponents: { authorizeBtn: () => () => null, authorizeOperationBtn: () => () => null } }];

export function Swagger() {
  return <SwaggerUI url="/api/openapi" plugins={PLUGINS} tryItOutEnabled docExpansion="list" defaultModelsExpandDepth={-1} />;
}
