/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.SCSF_VISUAL_TEST === '1' ? {distDir: '.next-visual'} : {}),
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'scsf.org',
        port: '',
        pathname: '/wp-content/**',
      },
      {
        protocol: 'https',
        hostname: 'gvxwlqyeqlq01lkb.public.blob.vercel-storage.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
