const createMDX = require('@next/mdx');

const securityHeaders = [
  // 1. Forces secure HTTPS connections
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload'
  },
  // 2. Prevents Clickjacking
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN'
  },
  // 3. Prevents MIME Sniffing
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff'
  },
  // 4. Protects user privacy tracking
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin'
  },
  // 5. Hardware Lock
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()'
  },
  // 6. Optimizes DNS resolution
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on'
  },
  // 7. Content Security Policy: only the services the site really uses
  //    (Google Analytics, Microsoft Clarity, Vercel Analytics, the Botpress demo iframe).
  //    'unsafe-eval' is only needed by the dev server.
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''} https://www.googletagmanager.com https://www.clarity.ms https://*.clarity.ms https://va.vercel-scripts.com`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "frame-src 'self' https://cdn.botpress.cloud",
      "connect-src 'self' https://*.clarity.ms https://c.bing.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://va.vercel-scripts.com https://vitals.vercel-insights.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'",
      'upgrade-insecure-requests',
    ].join('; '),
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['js', 'jsx', 'mdx', 'ts', 'tsx'],
  trailingSlash: true,
  // Don't advertise the framework in every response.
  poweredByHeader: false,
  
  // --- RETIRED SERVICE PAGES ---
  // The 5 old services were merged into 4 clearer offers; keep old links working.
  async redirects() {
    return [
      // --- ONE DOMAIN ---
      // Google should only see https://www.coderon.co.za. Visits to coderon.co.za (no www)
      // move there permanently, keeping the page path. /api/ is left alone so form posts and
      // webhooks aimed at the bare domain keep working (a redirect would drop the POST).
      // http:// to https:// is a Cloudflare setting ("Always Use HTTPS"), not code.
      {
        source: '/:path((?!api/).*)',
        has: [{ type: 'host', value: 'coderon.co.za' }],
        destination: 'https://www.coderon.co.za/:path',
        statusCode: 301,
      },
      ...['ai-solutions', 'digital-transformation', 'business-automation'].map((slug) => ({
        source: `/services/${slug}`,
        destination: '/services/custom-software/',
        permanent: true,
      })),
      // /impact duplicated the Work page.
      { source: '/impact', destination: '/playroom/', statusCode: 301 },
      // Retired Playroom demos: send old links and Google to the Work page.
      ...['ghost-fashion', 'sales-dashboard', 'fleet-tracker', 'sentiment-analyzer'].map((slug) => ({
        source: `/playroom/${slug}`,
        destination: '/playroom/',
        statusCode: 301,
      })),
      // The instant website check was retired; send old links to the quote form.
      { source: '/website-check', destination: '/contact/', permanent: false },
    ];
  },

  // --- SECURITY HEADERS ---
  async headers() {
    return [
      {
        // Apply these headers to ALL routes in the application
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },

  images: {
    // ✅ REMOVED: unoptimized: true  ← this was killing LCP
    // Kept small on purpose: every size × quality × format the optimiser makes counts
    // towards Vercel's monthly image limit (this team was paused once for going over).
    formats: ['image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [32, 64, 128, 256],
    qualities: [75], // the default; no <Image> sets its own quality
    // Our images rarely change, so keep optimised copies for 31 days instead of 60 seconds.
    minimumCacheTTL: 2678400,
  },
  // ✅ Compress responses
  compress: true,
  // ✅ Reduce bundle size
  experimental: {
    // Keep Next.js security-upgrade notices on for coding agents (the default, set explicitly).
    agentUpgrade: 'security',
    optimizePackageImports: [
      'framer-motion',
      'react-icons',
    ],
  },
};

// MDX here has no frontmatter support, so a post's "--- title: ... ---" block was parsed as a
// divider plus a heading and shown at the top of every article. This drops it (gray-matter
// still reads it in src/lib/journal.ts).
function remarkStripFrontmatter() {
  return (tree) => {
    const [first, second] = tree.children;
    if (first && first.type === 'thematicBreak' && second && second.type === 'heading') {
      tree.children.splice(0, 2);
    }
  };
}

const withMDX = createMDX({ options: { remarkPlugins: [remarkStripFrontmatter] } });

module.exports = withMDX(nextConfig);