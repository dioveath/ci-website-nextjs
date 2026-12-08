const useEmulators = process.env.NEXT_PUBLIC_FIREBASE_EMULATORS === '1';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  turbopack: { root: __dirname },
  async redirects() {
    return [
      { source: '/services', destination: '/business', permanent: true },
      { source: '/register', destination: '/login', permanent: true }
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
      { protocol: "https", hostname: "i.ytimg.com" }
    ]
  },
  env: {
    FIREBASE_AUTH_EMULATOR_HOST: useEmulators ? process.env.FIREBASE_AUTH_EMULATOR_HOST ?? '' : '',
    FIRESTORE_EMULATOR_HOST: useEmulators ? process.env.FIRESTORE_EMULATOR_HOST ?? '' : ''
  }
};

module.exports = nextConfig;
