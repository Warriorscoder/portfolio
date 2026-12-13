import type { NextConfig } from "next";

// Old standalone pages now open the matching object in the 3D room.
const LEGACY_SECTIONS = ["about", "experience", "projects", "contact"];

const nextConfig: NextConfig = {
  async redirects() {
    return LEGACY_SECTIONS.map((section) => ({
      source: `/${section}`,
      destination: `/?section=${section}`,
      permanent: true,
    }));
  },
};

export default nextConfig;
