import { query } from "convex/server";

export const ping = query({
  args: {},
  handler: async () => {
    return { ok: true, ts: Date.now() };
  },
});
