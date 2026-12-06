import type { MetadataRoute } from "next";
import { APP_URL, IS_PRODUCTION } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (!IS_PRODUCTION) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/painel", "/mobile", "/entrar", "/api/"],
    },
    sitemap: `${APP_URL}/sitemap.xml`,
  };
}
