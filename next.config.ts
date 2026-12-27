import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  logging: {
    // The community room asks for news every couple of seconds.
    incomingRequests: { ignore: [/^\/api\/community/] },
  },
};

export default nextConfig;
