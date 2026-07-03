import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const reports = pgTable("reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  author: text("author").notNull(),
  sector: text("sector").notNull(),
  subSector: text("sub_sector"),
  year: integer("year").notNull(),
  reportType: text("report_type").notNull(),
  description: text("description"),
  sourceUrl: text("source_url"),
  imageUrl: text("image_url"),
  status: text("status").notNull().default("pending"),
  submittedBy: text("submitted_by").default("Anonymous"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const contactSubmissions = pgTable("contact_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  firm: text("firm"),
  role: text("role"),
  reason: text("reason").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  firm: text("firm"),
  linkedinUrl: text("linkedin_url"),
  reason: text("reason"),
  couponCode: text("coupon_code"),
  amount: integer("amount").notNull(),
  status: text("status").notNull().default("reserved"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const MEMBERSHIP_PRICE = 20000;

export const COUPONS: Record<string, number> = {
  OCEANS5000: 5000,
};

export function applyCoupon(couponCode?: string | null): {
  valid: boolean;
  discount: number;
  amount: number;
  normalizedCode: string | null;
} {
  const code = couponCode?.trim().toUpperCase() || "";
  const discount = COUPONS[code] ?? 0;
  const valid = code.length > 0 && discount > 0;
  return {
    valid,
    discount: valid ? discount : 0,
    amount: MEMBERSHIP_PRICE - (valid ? discount : 0),
    normalizedCode: valid ? code : null,
  };
}

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertReportSchema = createInsertSchema(reports).omit({
  id: true,
  createdAt: true,
});

export const insertContactSchema = createInsertSchema(contactSubmissions).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;
export type Report = typeof reports.$inferSelect;
export type InsertContact = z.infer<typeof insertContactSchema>;
export type ContactSubmission = typeof contactSubmissions.$inferSelect;

export const insertOrderSchema = createInsertSchema(orders)
  .omit({
    id: true,
    amount: true,
    status: true,
    createdAt: true,
  })
  .extend({
    fullName: z.string().min(2, "Please enter your full name"),
    email: z.string().email("Please enter a valid email"),
    phone: z
      .string()
      .min(1, "Please enter your WhatsApp number")
      .regex(
        /^\+[1-9]\d{6,14}$/,
        "Please select a country and enter a valid number",
      ),
    firm: z.string().min(2, "Please tell us your firm or fund"),
    linkedinUrl: z
      .string()
      .url("Please enter a valid LinkedIn URL")
      .refine(
        (v) => {
          try {
            const host = new URL(v).hostname.toLowerCase();
            return host === "linkedin.com" || host.endsWith(".linkedin.com");
          } catch {
            return false;
          }
        },
        { message: "Please enter a valid LinkedIn profile URL" },
      ),
    reason: z.string().min(10, "Tell us a little more (at least 10 characters)"),
    couponCode: z.string().optional(),
  });

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;
