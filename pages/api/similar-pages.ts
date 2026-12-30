import { NextApiRequest, NextApiResponse } from "next";
import { similarDocsPages } from "../../lib/similarPages";

/** Page suggestions for the 404 page, which is prebuilt and can't rank them. */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET") {
    return res
      .status(405)
      .setHeader("Allow", "GET")
      .json({ error: `${req.method} method is not accepted.` });
  }

  const { path } = req.query;
  if (typeof path !== "string" || !path) {
    return res.status(400).json({ error: "Path is required." });
  }

  // Only the start of a long path is needed, and matching costs time.
  const results = await similarDocsPages(path.slice(0, 300));
  return res
    .status(200)
    .setHeader("Cache-Control", "public, max-age=3600")
    .json({ results });
}
