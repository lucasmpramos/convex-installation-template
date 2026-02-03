import { query, mutation } from "convex/server";
import { v } from "convex/values";

export const recent = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = Math.min(Math.max(args.limit ?? 20, 1), 200);
    return await ctx.db.query("messages").order("desc").take(limit);
  },
});

export const listWithContacts = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = Math.min(Math.max(args.limit ?? 50, 1), 200);
    const messages = await ctx.db.query("messages").order("desc").take(limit);
    const contactIds = Array.from(new Set(messages.map((m) => m.contactId)));
    const contacts = await Promise.all(contactIds.map((id) => ctx.db.get(id)));
    const contactMap = new Map(contacts.filter(Boolean).map((c: any) => [c._id, c]));

    return messages.map((m) => ({
      ...m,
      contact: contactMap.get(m.contactId) ?? null,
    }));
  },
});

export const create = mutation({
  args: {
    channel: v.string(),
    contactId: v.id("contacts"),
    direction: v.union(v.literal("in"), v.literal("out")),
    text: v.string(),
    timestamp: v.optional(v.number()),
    agentId: v.optional(v.string()),
    sessionId: v.optional(v.id("sessions")),
    messageId: v.optional(v.string()),
    mediaType: v.optional(v.string()),
    mediaUrl: v.optional(v.string()),
    metadata: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    const ts = args.timestamp ?? Date.now();
    return await ctx.db.insert("messages", {
      channel: args.channel,
      contactId: args.contactId,
      direction: args.direction,
      text: args.text,
      timestamp: ts,
      agentId: args.agentId,
      sessionId: args.sessionId,
      messageId: args.messageId,
      mediaType: args.mediaType,
      mediaUrl: args.mediaUrl,
      metadata: args.metadata,
    });
  },
});
