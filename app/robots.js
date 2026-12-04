export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/mayorista', '/m/', '/admin', '/api/']
    },
    sitemap: 'https://zona-gamer.store/sitemap.xml',
  };
}
