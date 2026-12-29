import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  turbopack: { root: process.cwd() },
  async headers() {
    return [
      {
        // HTML/API sempre frescos: evita que o navegador guarde HTML antigo apontando para
        // chunks JS que já não existem depois de um novo build (o que quebra cliques/filtros/players).
        source: '/((?!_next/static|_next/image|images/|favicon.ico).*)',
        headers: [{ key: 'Cache-Control', value: 'no-store, max-age=0, must-revalidate' }],
      },
    ];
  },
};

export default nextConfig;
