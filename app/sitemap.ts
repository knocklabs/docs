import { MetadataRoute } from "next";

import {
  getAllFilesInDir,
  CONTENT_DIR,
  DOCS_FILE_EXTENSIONS,
} from "../lib/content.server";
import { BASE_URL } from "../lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  const filePaths = getAllFilesInDir(CONTENT_DIR, [], DOCS_FILE_EXTENSIONS)
    // __api-reference and __mapi-reference back the API reference pages and
    // 404 at their own paths
    .filter((path) => !path.replace(CONTENT_DIR, "").startsWith("__"));

  const pages = filePaths.map((path) => {
    const slug = path.replace(CONTENT_DIR, "").replace(/\.mdx?$/, "");

    return {
      url: `${BASE_URL}/${slug}`,
      lastModified: new Date(),
      priority: 1,
      changeFrequency: "daily",
    };
  });

  return [
    {
      url: BASE_URL,
      lastModified: new Date(),
      priority: 1,
      changeFrequency: "daily",
    },
  ].concat(pages) as MetadataRoute.Sitemap;
}
