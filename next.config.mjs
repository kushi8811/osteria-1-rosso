/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [{ source: "/new-year", destination: "/#new-year-dinner", permanent: true }];
  },
};
export default nextConfig;
