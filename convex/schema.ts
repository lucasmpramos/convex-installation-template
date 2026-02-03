import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  contacts: defineTable({
    phone: v.string(),
    jid: v.optional(v.string()),
    name: v.optional(v.string()),
    nickname: v.optional(v.string()),
    email: v.optional(v.string()),
    notes: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_phone", ["phone"])
    .index("by_jid", ["jid"])
    .index("by_name", ["name"]),

  messages: defineTable({
    agentId: v.optional(v.string()),
    sessionId: v.optional(v.id("sessions")),
    channel: v.string(),
    contactId: v.id("contacts"),
    direction: v.union(v.literal("in"), v.literal("out")),
    text: v.string(),
    mediaType: v.optional(v.string()),
    mediaUrl: v.optional(v.string()),
    messageId: v.optional(v.string()),
    timestamp: v.number(),
    metadata: v.optional(v.any()),
  })
    .index("by_agent", ["agentId"])
    .index("by_session", ["sessionId"])
    .index("by_contact", ["contactId"])
    .index("by_channel", ["channel"])
    .index("by_timestamp", ["timestamp"])
    .index("by_contact_timestamp", ["contactId", "timestamp"]),

  projects: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    status: v.union(
      v.literal("active"),
      v.literal("paused"),
      v.literal("completed"),
      v.literal("archived"),
    ),
    color: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_status", ["status"])
    .index("by_name", ["name"]),

  tasks: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    projectId: v.optional(v.id("projects")),
    status: v.union(
      v.literal("backlog"),
      v.literal("todo"),
      v.literal("doing"),
      v.literal("done"),
      v.literal("blocked"),
    ),
    priority: v.union(
      v.literal("low"),
      v.literal("medium"),
      v.literal("high"),
      v.literal("urgent"),
    ),
    owner: v.optional(v.string()),
    dueDate: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
    notes: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_project", ["projectId"])
    .index("by_status", ["status"])
    .index("by_owner", ["owner"])
    .index("by_priority", ["priority"])
    .index("by_due", ["dueDate"]),

  sessions: defineTable({
    sessionKey: v.string(),
    agentId: v.string(),
    channel: v.string(),
    peerId: v.optional(v.string()),
    contactId: v.optional(v.id("contacts")),
    messageCount: v.number(),
    lastActiveAt: v.number(),
    createdAt: v.number(),
    metadata: v.optional(v.any()),
  })
    .index("by_key", ["sessionKey"])
    .index("by_agent", ["agentId"])
    .index("by_contact", ["contactId"])
    .index("by_last_active", ["lastActiveAt"]),
});
