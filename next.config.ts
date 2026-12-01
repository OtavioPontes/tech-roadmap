import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Miniaturas dos vídeos do YouTube
    remotePatterns: [new URL("https://i.ytimg.com/vi/**")],
  },
  // As lições ficaram poucas horas em /licoes antes de irem para /lessons.
  async redirects() {
    return [
      { source: "/licoes", destination: "/lessons", permanent: true },
      { source: "/licoes/:slug", destination: "/lessons/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
