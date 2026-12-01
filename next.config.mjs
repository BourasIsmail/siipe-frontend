/** @type {import('next').NextConfig} */
const nextConfig = {
  // Minimal self-contained server bundle for the Docker image — see Dockerfile.
  output: 'standalone',
};

export default nextConfig;
