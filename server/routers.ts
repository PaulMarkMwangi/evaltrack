import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import {
  createEvaluation,
  getTrackerSettings,
  listEvaluations,
  updateCompletionTarget,
} from "./db";
import { z } from "zod";

const outcomeSchema = z.enum(["passed", "failed", "pending"]);

function toDateKey(value: Date) {
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function startOfDay(date: Date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

function startOfWeek(date: Date) {
  const result = startOfDay(date);
  const day = result.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  result.setDate(result.getDate() + mondayOffset);
  return result;
}

function serializeEvaluation(
  row: Awaited<ReturnType<typeof listEvaluations>>[number]
) {
  return {
    ...row,
    completedAt: row.completedAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
  };
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  evaluation: router({
    overview: publicProcedure.query(async () => {
      const [rows, settings] = await Promise.all([
        listEvaluations(),
        getTrackerSettings(),
      ]);
      const now = new Date();
      const todayStart = startOfDay(now);
      const weekStart = startOfWeek(now);
      const completedRows = rows.filter(row => row.outcome !== "pending");
      const today = completedRows.filter(
        row => row.completedAt >= todayStart
      ).length;
      const week = completedRows.filter(
        row => row.completedAt >= weekStart
      ).length;
      const passed = rows.filter(row => row.outcome === "passed").length;
      const failed = rows.filter(row => row.outcome === "failed").length;
      const pending = rows.filter(row => row.outcome === "pending").length;
      const daily = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(weekStart);
        date.setDate(weekStart.getDate() + index);
        const next = new Date(date);
        next.setDate(date.getDate() + 1);
        return {
          date: toDateKey(date),
          label: date.toLocaleDateString("en-US", { weekday: "short" }),
          value: completedRows.filter(
            row => row.completedAt >= date && row.completedAt < next
          ).length,
        };
      });
      return {
        target: settings.completionTarget,
        totals: {
          completed: completedRows.length,
          today,
          week,
          passed,
          failed,
          pending,
          total: rows.length,
        },
        daily,
        recent: rows.slice(0, 8).map(serializeEvaluation),
      };
    }),
    list: publicProcedure
      .input(
        z
          .object({
            search: z.string().optional(),
            outcome: outcomeSchema.optional(),
          })
          .optional()
      )
      .query(async ({ input }) => {
        const rows = await listEvaluations();
        const search = input?.search?.trim().toLowerCase();
        return rows
          .filter(row => {
            const matchesOutcome =
              !input?.outcome || row.outcome === input.outcome;
            const matchesSearch =
              !search ||
              [row.evaluator, row.category, row.notes ?? ""].some(value =>
                value.toLowerCase().includes(search)
              );
            return matchesOutcome && matchesSearch;
          })
          .map(serializeEvaluation);
      }),
    create: publicProcedure
      .input(
        z.object({
          evaluator: z.string().trim().min(1).max(120),
          category: z.string().trim().min(1).max(120),
          outcome: outcomeSchema,
          notes: z.string().trim().max(2000).optional(),
          completedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        })
      )
      .mutation(async ({ input }) => {
        const id = await createEvaluation({
          evaluator: input.evaluator,
          category: input.category,
          outcome: input.outcome,
          notes: input.notes || null,
          completedAt: new Date(`${input.completedAt}T12:00:00`),
        });
        return { id };
      }),
    updateTarget: publicProcedure
      .input(z.object({ target: z.number().int().min(1).max(100000) }))
      .mutation(({ input }) => updateCompletionTarget(input.target)),
  }),
});

export type AppRouter = typeof appRouter;
