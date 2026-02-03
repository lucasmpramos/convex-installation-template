import { query, mutation } from "convex/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("contacts").order("desc").collect();
  },
});

export const findOrCreate = mutation({
  args: {
    phone: v.string(),
    name: v.optional(v.string()),
    jid: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("contacts")
      .withIndex("by_phone", (q) => q.eq("phone", args.phone))
      .first();

    const now = Date.now();

    if (existing) {
      await ctx.db.patch(existing._id, {
        name: args.name ?? existing.name,
        jid: args.jid ?? existing.jid,
        updatedAt: now,
      });
      return existing._id;
    }

    return await ctx.db.insert("contacts", {
      phone: args.phone,
      name: args.name,
      jid: args.jid,
      createdAt: now,
      updatedAt: now,
    });
  },
});
