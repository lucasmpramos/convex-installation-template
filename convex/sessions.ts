import { query, mutation } from "convex/server";
import { v } from "convex/values";

export const upsert = mutation({
  args: {
    sessionKey: v.string(),
    agentId: v.string(),
    channel: v.string(),
    peerId: v.optional(v.string()),
    contactId: v.optional(v.id("contacts")),
    messageCount: v.number(),
    lastActiveAt: v.number(),
    metadata: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("sessions")
      .withIndex("by_key", (q) => q.eq("sessionKey", args.sessionKey))
      .first();

    const now = Date.now();

    if (existing) {
      await ctx.db.patch(existing._id, {
        agentId: args.agentId,
        channel: args.channel,
        peerId: args.peerId,
        contactId: args.contactId,
        messageCount: args.messageCount,
        lastActiveAt: args.lastActiveAt,
        metadata: args.metadata,
      });
      return existing._id;
    }

    return await ctx.db.insert("sessions", {
      sessionKey: args.sessionKey,
      agentId: args.agentId,
      channel: args.channel,
      peerId: args.peerId,
      contactId: args.contactId,
      messageCount: args.messageCount,
      lastActiveAt: args.lastActiveAt,
      createdAt: now,
      metadata: args.metadata,
    });
  },
});

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("sessions").order("desc").collect();
  },
});
