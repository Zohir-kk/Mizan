import { randomUUID } from "crypto";
import { Redis } from "@upstash/redis";
import { z } from "zod";
import { StudyBranchSchema, StudyYearSchema } from "@/schemas/evaluation";

export const FeedbackCategorySchema = z.enum([
  "suggestion",
  "bug",
  "praise",
  "other",
]);

export type FeedbackCategory = z.infer<typeof FeedbackCategorySchema>;

export const FeedbackSubmissionSchema = z.object({
  category: FeedbackCategorySchema.default("suggestion"),
  rating: z.number().int().min(1).max(5).optional(),
  message: z
    .string()
    .trim()
    .min(5, "Please write at least 5 characters of feedback.")
    .max(1500, "Feedback cannot exceed 1,500 characters."),
  name: z.string().trim().max(80).optional(),
  contact: z.string().trim().max(120).optional(),
  studyYear: StudyYearSchema.optional(),
  studyBranch: StudyBranchSchema.optional(),
  locale: z.enum(["en", "ar"]).optional(),
});

export type FeedbackSubmissionInput = z.infer<typeof FeedbackSubmissionSchema>;

export interface FeedbackReply {
  id: string;
  sender?: "admin" | "student";
  message: string;
  repliedAt: number;
  emailedTo?: string;
  readByStudent?: boolean;
}

export interface UserFeedbackItem {
  id: string;
  category: FeedbackCategory;
  rating?: number;
  message: string;
  name?: string;
  contact?: string;
  studentEmail?: string;
  studyYear?: "1AS" | "2AS" | "3AS";
  studyBranch?: "SCI_TECH" | "GESTION" | "LETTRES_PHILO" | "LANGUES";
  locale?: "en" | "ar";
  createdAt: number;
  read: boolean;
  replies?: FeedbackReply[];
}

export const AdminFeedbackReplySchema = z.object({
  id: z.string().trim().min(1, "Feedback ID is required."),
  message: z
    .string()
    .trim()
    .min(2, "Please write at least 2 characters.")
    .max(2000, "Reply cannot exceed 2,000 characters."),
});

export const StudentFeedbackReplySchema = z.object({
  id: z.string().trim().min(1, "Feedback ID is required."),
  message: z
    .string()
    .trim()
    .min(2, "Please write at least 2 characters.")
    .max(1500, "Reply cannot exceed 1,500 characters."),
});

const EmailCheckSchema = z.string().trim().email();

export function extractValidEmail(raw?: string | null): string | null {
  if (!raw) return null;
  const parsed = EmailCheckSchema.safeParse(raw);
  return parsed.success ? parsed.data.toLowerCase() : null;
}

export function getFeedbackReplyEmail(
  item: Pick<UserFeedbackItem, "studentEmail" | "contact">
): string | null {
  return extractValidEmail(item.studentEmail) || extractValidEmail(item.contact);
}

const FEEDBACK_LIST_KEY = "ktabti:user_feedback";
const MAX_FEEDBACK_ITEMS = 200;

const globalForFeedback = globalThis as unknown as {
  __ktabtiDevFeedback?: UserFeedbackItem[];
};

function hasRedisEnv(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  );
}

function getRedis(): Redis | null {
  if (!hasRedisEnv()) return null;
  return Redis.fromEnv();
}

function getDevStore(): UserFeedbackItem[] {
  if (!globalForFeedback.__ktabtiDevFeedback) {
    globalForFeedback.__ktabtiDevFeedback = [];
  }
  return globalForFeedback.__ktabtiDevFeedback;
}

export async function saveUserFeedback(
  input: FeedbackSubmissionInput,
  options?: { studentEmail?: string | null }
): Promise<{ item: UserFeedbackItem; storedIn: "redis" | "dev_memory" | "email_only" }> {
  const verifiedStudentEmail = extractValidEmail(options?.studentEmail);
  const item: UserFeedbackItem = {
    id: `fb_${Date.now()}_${randomUUID().slice(0, 8)}`,
    category: input.category,
    rating: input.rating,
    message: input.message,
    name: input.name || undefined,
    contact: input.contact || undefined,
    studentEmail: verifiedStudentEmail || undefined,
    studyYear: input.studyYear,
    studyBranch: input.studyBranch,
    locale: input.locale,
    createdAt: Date.now(),
    read: false,
  };

  const redis = getRedis();
  if (redis) {
    await redis.lpush(FEEDBACK_LIST_KEY, JSON.stringify(item));
    await redis.ltrim(FEEDBACK_LIST_KEY, 0, MAX_FEEDBACK_ITEMS - 1);
    return { item, storedIn: "redis" };
  }

  if (process.env.NODE_ENV !== "production") {
    const devStore = getDevStore();
    devStore.unshift(item);
    if (devStore.length > MAX_FEEDBACK_ITEMS) {
      devStore.length = MAX_FEEDBACK_ITEMS;
    }
    return { item, storedIn: "dev_memory" };
  }

  return { item, storedIn: "email_only" };
}

export async function listUserFeedback(): Promise<{
  items: UserFeedbackItem[];
  configured: boolean;
}> {
  const redis = getRedis();
  if (!redis) {
    if (process.env.NODE_ENV !== "production") {
      return { items: [...getDevStore()], configured: true };
    }
    return { items: [], configured: false };
  }

  const rawList = await redis.lrange<string | UserFeedbackItem>(
    FEEDBACK_LIST_KEY,
    0,
    MAX_FEEDBACK_ITEMS - 1
  );
  if (!rawList || rawList.length === 0) {
    return { items: [], configured: true };
  }

  const items = rawList
    .map((entry) => {
      if (typeof entry === "string") {
        try {
          return JSON.parse(entry) as UserFeedbackItem;
        } catch {
          return null;
        }
      }
      return entry;
    })
    .filter((entry): entry is UserFeedbackItem => Boolean(entry && entry.id));

  return { items, configured: true };
}

async function mutateFeedbackList(
  mutator: (items: UserFeedbackItem[]) => UserFeedbackItem[]
): Promise<void> {
  const redis = getRedis();
  if (!redis) {
    if (process.env.NODE_ENV !== "production") {
      globalForFeedback.__ktabtiDevFeedback = mutator([...getDevStore()]);
    }
    return;
  }

  const { items } = await listUserFeedback();
  const updated = mutator(items);
  await redis.del(FEEDBACK_LIST_KEY);
  if (updated.length > 0) {
    await redis.rpush(
      FEEDBACK_LIST_KEY,
      ...updated.map((item) => JSON.stringify(item))
    );
  }
}

export async function getUserFeedbackById(
  id: string
): Promise<UserFeedbackItem | null> {
  const { items } = await listUserFeedback();
  return items.find((item) => item.id === id) ?? null;
}

export async function addFeedbackReply(params: {
  id: string;
  message: string;
  sender?: "admin" | "student";
  emailedTo?: string | null;
}): Promise<UserFeedbackItem | null> {
  const sender = params.sender ?? "admin";
  const reply: FeedbackReply = {
    id: `rep_${Date.now()}_${randomUUID().slice(0, 6)}`,
    sender,
    message: params.message,
    repliedAt: Date.now(),
    emailedTo: params.emailedTo || undefined,
    readByStudent: sender === "student",
  };

  let updatedItem: UserFeedbackItem | null = null;
  await mutateFeedbackList((items) =>
    items.map((item) => {
      if (item.id !== params.id) return item;
      updatedItem = {
        ...item,
        read: sender === "admin",
        replies: [...(item.replies ?? []), reply],
      };
      return updatedItem;
    })
  );

  return updatedItem;
}

export async function listFeedbackForStudentEmail(
  email: string
): Promise<UserFeedbackItem[]> {
  const normalized = extractValidEmail(email);
  if (!normalized) return [];
  const { items } = await listUserFeedback();
  return items.filter(
    (item) => extractValidEmail(item.studentEmail) === normalized
  );
}

export async function markStudentRepliesRead(email: string): Promise<void> {
  const normalized = extractValidEmail(email);
  if (!normalized) return;

  await mutateFeedbackList((items) =>
    items.map((item) => {
      if (extractValidEmail(item.studentEmail) !== normalized) return item;
      if (!item.replies || item.replies.every((r) => r.readByStudent)) {
        return item;
      }
      return {
        ...item,
        replies: item.replies.map((r) => ({ ...r, readByStudent: true })),
      };
    })
  );
}

export async function markAllFeedbackRead(): Promise<void> {
  await mutateFeedbackList((items) =>
    items.map((item) => ({ ...item, read: true }))
  );
}

export async function deleteUserFeedbackItem(id: string): Promise<void> {
  await mutateFeedbackList((items) => items.filter((item) => item.id !== id));
}

export async function clearAllUserFeedback(): Promise<void> {
  const redis = getRedis();
  if (!redis) {
    if (process.env.NODE_ENV !== "production") {
      globalForFeedback.__ktabtiDevFeedback = [];
    }
    return;
  }
  await redis.del(FEEDBACK_LIST_KEY);
}
