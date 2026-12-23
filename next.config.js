/** @type {import('next').NextConfig} */
const nextConfig = {
  // Blogikoodi katsoo levyltä, onko kuva olemassa, joten Next pakkaisi koko public-kansion
  // palvelinfunktioon. Videoiden kanssa paketti ylittää 250 Mt:n rajan ja julkaisu epäonnistuu.
  // Videot tarjoillaan staattisina tiedostoina, joten funktio ei tarvitse niitä.
  outputFileTracingExcludes: {
    '*': ['public/**/*.mp4'],
  },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async rewrites() {
    // Esitykset ovat staattisia sivuja public/esitykset/<slug>/index.html
    // (scripts/rakenna-esitys.py) — siisti osoite ilman index.html-päätettä.
    return [
      { source: '/esitykset/:slug', destination: '/esitykset/:slug/index.html' },
    ];
  },
  async redirects() {
    return [
      {
        source: '/caset/openclaw',
        destination: '/blog/openclaw-arkkitehtuuri',
        permanent: true,
      },
      { source: '/blogi', destination: '/blog', permanent: true },
      { source: '/blogi/:slug', destination: '/blog/:slug', permanent: true },
    ];
  },
};

module.exports = nextConfig;
