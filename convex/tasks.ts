import { query, mutation } from "convex/server";
import { v } from "convex/values";

const statusValues = ["backlog", "todo", "doing", "done", "blocked"] as const;
const priorityValues = ["low", "medium", "high", "urgent"] as const;

type Status = (typeof statusValues)[number];
type Priority = (typeof priorityValues)[number];

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("tasks").order("desc").collect();
  },
});

export const listOpen = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("tasks")
      .filter((q) => q.neq(q.field("status"), "done"))
      .order("desc")
      .collect();
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    projectId: v.optional(v.id("projects")),
    status: v.optional(v.union(...statusValues.map((s) => v.literal(s)) as any)),
    priority: v.optional(v.union(...priorityValues.map((p) => v.literal(p)) as any)),
    owner: v.optional(v.string()),
    dueDate: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const status = (args.status ?? "todo") as Status;
    const priority = (args.priority ?? "medium") as Priority;

    return await ctx.db.insert("tasks", {
      title: args.title,
      description: args.description,
      projectId: args.projectId,
      status,
      priority,
      owner: args.owner,
      dueDate: args.dueDate,
      tags: args.tags,
      notes: args.notes,
      createdAt: now,
      updatedAt: now,
      completedAt: status === "done" ? now : undefined,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("tasks"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    projectId: v.optional(v.id("projects")),
    status: v.optional(v.union(...statusValues.map((s) => v.literal(s)) as any)),
    priority: v.optional(v.union(...priorityValues.map((p) => v.literal(p)) as any)),
    owner: v.optional(v.string()),
    dueDate: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const patch: any = { updatedAt: now };
    for (const k of [
      "title",
      "description",
      "projectId",
      "status",
      "priority",
      "owner",
      "dueDate",
      "tags",
      "notes",
    ] as const) {
      if (args[k] !== undefined) patch[k] = args[k];
    }
    if (patch.status === "done") patch.completedAt = now;
    return await ctx.db.patch(args.id, patch);
  },
});

export const setStatus = mutation({
  args: {
    id: v.id("tasks"),
    status: v.union(...statusValues.map((s) => v.literal(s)) as any),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.patch(args.id, {
      status: args.status,
      updatedAt: now,
      completedAt: args.status === "done" ? now : undefined,
    });
  },
});

export const remove = mutation({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
    return { ok: true };
  },
});
