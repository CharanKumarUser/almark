import type { MetadataRoute } from "next";
import { getAbsoluteUrl } from "@/src/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/admin/login",
        "/api/",
        "/search",
        "/owner",
        "/favorites",
        "/login",
        "/signup",
        "/add-business",
      ],
    },
    sitemap: getAbsoluteUrl("/sitemap.xml"),
  };
}
