import type { Express, Request, Response, NextFunction } from "express";
import express from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import { insertReportSchema, insertContactSchema, insertOrderSchema, applyCoupon, MEMBERSHIP_PRICE } from "@shared/schema";
import { seedDatabase } from "./seed";
import { sendContactEmails, sendOrderEmails } from "./email";
import crypto from "crypto";
import { execSync } from "child_process";

const ADMIN_EMAILS = ["mail2manaskr@gmail.com"];

const PORTKEY_API_KEY = "i7IQm8eryYzcfG07fL+DV4s9TOtX";
const PORTKEY_BASE_URL = "https://portkey.bain.dev/v1";
const PORTKEY_CHAT_MODEL = "@personal-openai/gpt-4o";
const PORTKEY_IMAGE_MODEL = "@personal-openai/dall-e-3";

function getOpenAIKey(): string | undefined {
  return PORTKEY_API_KEY;
}

async function openaiChatCompletion(messages: Array<{role: string; content: string}>, options: {response_format?: {type: string}; max_tokens?: number} = {}) {
  if (!PORTKEY_API_KEY) throw new Error("No API key configured");
  const body: any = { model: PORTKEY_CHAT_MODEL, messages };
  if (options.response_format) body.response_format = options.response_format;
  if (options.max_tokens) body.max_completion_tokens = options.max_tokens;
  const res = await fetch(`${PORTKEY_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${PORTKEY_API_KEY}` },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`AI API error ${res.status}: ${err}`);
  }
  return res.json();
}

async function openaiImageGeneration(prompt: string) {
  if (!PORTKEY_API_KEY) throw new Error("No API key configured");
  const res = await fetch(`${PORTKEY_BASE_URL}/images/generations`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${PORTKEY_API_KEY}` },
    body: JSON.stringify({ model: PORTKEY_IMAGE_MODEL, prompt, n: 1, size: "1024x1024" }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`AI Image API error ${res.status}: ${err}`);
  }
  return res.json();
}

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => {
      const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2)}${path.extname(file.originalname)}`;
      cb(null, uniqueName);
    },
  }),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"));
    }
  },
});

const excelUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => {
      const uniqueName = `bulk_${Date.now()}${path.extname(file.originalname)}`;
      cb(null, uniqueName);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
      "text/csv",
    ];
    if (allowed.includes(file.mimetype) || file.originalname.match(/\.(xlsx|xls|csv)$/i)) {
      cb(null, true);
    } else {
      cb(new Error("Only Excel (.xlsx, .xls) and CSV files are allowed"));
    }
  },
});

function isAdminEmail(email: string): boolean {
  return ADMIN_EMAILS.includes(email.toLowerCase().trim());
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.session?.adminEmail) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
}

async function extractMetadataWithAI(text: string): Promise<{ title: string; author: string; sector: string; subSector: string; year: number; reportType: string; description: string } | null> {
  if (!getOpenAIKey()) return null;

  try {
    const response = await openaiChatCompletion([
      {
        role: "system",
        content: `You are an expert metadata extractor for venture capital, private equity, consulting, and industry research reports — primarily focused on the Indian market but also global reports from firms like McKinsey, BCG, Bain, EY, PwC, Deloitte, KPMG, etc.

You will receive text extracted from a PDF report (cover page text, table of contents, first few pages, or a filename/URL). Your job is to carefully read the content and extract accurate metadata.

CRITICAL RULES:
- For "year": Look for explicit publication dates, copyright years, or year references in the content (e.g. "2024", "FY2025", "Annual Report 2023"). If the report covers a specific year (like "India Tech 2024"), use that year. Do NOT default to the current year unless there is genuinely no year indicator at all. Check for patterns like "Published: Month YYYY", "© YYYY", or year in the title.
- For "author": This is the publishing ORGANIZATION, not individual authors. Look for firm names like "Boston Consulting Group", "McKinsey & Company", "EY", "PwC", "Bain & Company", "Accel", "Sequoia Capital", "Blume Ventures", etc. Check logos, copyright notices, headers/footers.
- For "sector": Choose the BEST match from the allowed list based on the report's actual content and topic. Read the text carefully — don't just pattern-match on keywords. If a report discusses multiple sectors, pick the primary focus.
- For "title": Extract the actual report title as it appears on the cover or in the document. Clean it up (remove extra whitespace, fix capitalization) but don't invent a title.
- For "reportType": Determine from the content structure — is it an annual review, a deep dive into one topic, a market landscape overview, an investment thesis, a quarterly update, or an outlook/forecast?

Respond in JSON format:
{
  "title": "exact report title from the document",
  "author": "publishing organization name",
  "sector": "one of: AI & Deeptech, Agritech, Automobiles, Climate & Sustainability, Consumer Tech, Content & Media, Education and Training, Employment, EV & Renewables, Financial Services, Healthcare, Hospitality QSR & Food, Human Resources, India GDP, India Stack, Industrials Materials & Manufacturing, Infrastructure & Security, Insurance, IT & Outsourcing, Jewelry, National Infrastructure, National Security, Natural Resources, Real Estate, Research & Development, Retail, Social & Advertising, Software, Space & Aerospaces, Telecom, Travel & Tourism, Venture Capital & Private Equity",
  "subSector": "specific sub-category (e.g. Digital Payments, Generative AI, Cloud Infrastructure, Wealth Management, Electric Vehicles, UPI, SaaS, D2C)",
  "year": publication year as a number,
  "reportType": "one of: Thesis, Market Map, Annual Review, Quarterly Update, Deep Dive, Landscape, Outlook",
  "description": "2-3 sentence professional summary based on what the report actually covers"
}

If you truly cannot determine a field from the provided text, use empty string (or 0 for year). But try hard — most reports contain enough clues for all fields.`,
      },
      {
        role: "user",
        content: text.substring(0, 8000),
      },
    ], { response_format: { type: "json_object" }, max_tokens: 800 });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return {
      title: result.title || "",
      author: result.author || "",
      sector: result.sector || "",
      subSector: result.subSector || "",
      year: result.year || 0,
      reportType: result.reportType || "Thesis",
      description: result.description || "",
    };
  } catch (error: any) {
    console.error("AI metadata extraction failed:", error?.message || error);
    return null;
  }
}

async function ensurePortraitThumbnail(filePath: string): Promise<void> {
  try {
    const dims = execSync(`magick identify -format "%wx%h" "${filePath}"`, { timeout: 5000, stdio: "pipe" }).toString().trim();
    const [w, h] = dims.split("x").map(Number);
    if (w >= h) {
      const targetH = Math.round(w * 4 / 3);
      if (targetH <= h) return;
      const extraH = targetH - h;

      const topEdgeColor = execSync(
        `magick "${filePath}" -gravity North -crop ${w}x3+0+0 -resize 1x1! -format "%[hex:u.p{0,0}]" info:`,
        { timeout: 5000, stdio: "pipe" }
      ).toString().trim();
      const bottomEdgeColor = execSync(
        `magick "${filePath}" -gravity South -crop ${w}x3+0+0 -resize 1x1! -format "%[hex:u.p{0,0}]" info:`,
        { timeout: 5000, stdio: "pipe" }
      ).toString().trim();

      const topPad = Math.round(extraH * 0.3);
      const bottomPad = extraH - topPad;

      const tmpCanvas = filePath.replace(/\.\w+$/, "_portrait_tmp.png");
      execSync(
        `magick -size ${w}x${targetH} xc:"#${topEdgeColor}" ` +
        `\\( -size ${w}x${topPad} gradient:"#${topEdgeColor}-#${topEdgeColor}" \\) -gravity North -composite ` +
        `\\( -size ${w}x${bottomPad} gradient:"#${bottomEdgeColor}-#${bottomEdgeColor}" \\) -gravity South -composite ` +
        `"${filePath}" -gravity North -geometry +0+${topPad} -composite ` +
        `"${tmpCanvas}"`,
        { timeout: 15000, stdio: "pipe" }
      );

      fs.renameSync(tmpCanvas, filePath);
      console.log(`Converted landscape to portrait: ${filePath} (${w}x${h} -> ${w}x${targetH}, top=${topEdgeColor}, bottom=${bottomEdgeColor})`);
    }
  } catch (error) {
    try {
      const dims = execSync(`magick identify -format "%wx%h" "${filePath}"`, { timeout: 5000, stdio: "pipe" }).toString().trim();
      const [w, h] = dims.split("x").map(Number);
      if (w >= h) {
        const newH = Math.round(w * 4 / 3);
        if (newH > h) {
          const color = execSync(`magick "${filePath}" -resize 1x1! -format "%[hex:u.p{0,0}]" info:`, { timeout: 5000, stdio: "pipe" }).toString().trim();
          execSync(`magick "${filePath}" -gravity North -background "#${color}" -extent "${w}x${newH}" "${filePath}"`, { timeout: 15000, stdio: "pipe" });
          console.log(`Fallback portrait conversion: ${filePath} (${w}x${h} -> ${w}x${newH})`);
        }
      }
    } catch (fallbackError) {
      console.error("Portrait conversion failed:", fallbackError);
    }
  }
}

async function extractPdfThumbnail(pdfPath: string): Promise<string | null> {
  try {
    const outputBase = path.join(uploadDir, `thumb_${crypto.randomUUID()}`);
    execSync(
      `pdftoppm -png -f 1 -l 1 -r 200 -singlefile "${pdfPath}" "${outputBase}"`,
      { timeout: 15000, stdio: "pipe" }
    );
    const outputFile = `${outputBase}.png`;
    if (fs.existsSync(outputFile)) {
      await ensurePortraitThumbnail(outputFile);
      const filename = path.basename(outputFile);
      return `/uploads/${filename}`;
    }
    return null;
  } catch (error) {
    console.error("PDF thumbnail extraction failed:", error);
    return null;
  }
}

function bufferIsPdf(buffer: Buffer): boolean {
  const searchLen = Math.min(buffer.length, 1024);
  for (let i = 0; i < searchLen - 3; i++) {
    if (buffer[i] === 0x25 && buffer[i+1] === 0x50 && buffer[i+2] === 0x44 && buffer[i+3] === 0x46) return true;
  }
  return false;
}

async function tryFetchPdf(url: string, timeoutMs = 15000): Promise<Buffer | null> {
  try {
    const headers: Record<string, string> = {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      "Accept": "application/pdf,application/octet-stream,*/*",
      "Accept-Language": "en-US,en;q=0.9",
      "Referer": new URL(url).origin + "/",
    };
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(timeoutMs), redirect: "follow" });
    if (!res.ok) return null;
    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.length < 1000 || !bufferIsPdf(buffer)) return null;
    return buffer;
  } catch {
    return null;
  }
}

async function findWaybackUrl(originalUrl: string): Promise<string | null> {
  try {
    const cdxUrl = `https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(originalUrl)}&output=json&limit=1&filter=statuscode:200&fl=timestamp`;
    const res = await fetch(cdxUrl, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const data = await res.json() as string[][];
    if (data.length < 2) return null;
    const timestamp = data[1][0];
    return `https://web.archive.org/web/${timestamp}id_/${originalUrl}`;
  } catch {
    return null;
  }
}

async function downloadPdfToTmp(pdfUrl: string): Promise<string | null> {
  const tmpPath = path.join(uploadDir, `tmp_${crypto.randomUUID()}.pdf`);
  try {
    let buffer = await tryFetchPdf(pdfUrl, 12000);

    if (!buffer) {
      console.log("Direct download failed, trying Wayback Machine...");
      const waybackExact = await findWaybackUrl(pdfUrl);
      if (waybackExact) {
        console.log("Found archived version:", waybackExact);
        buffer = await tryFetchPdf(waybackExact, 15000);
      }
      if (!buffer) {
        buffer = await tryFetchPdf(`https://web.archive.org/web/2024/${pdfUrl}`, 15000);
      }
      if (!buffer) {
        buffer = await tryFetchPdf(`https://web.archive.org/web/${pdfUrl}`, 15000);
      }
    }

    if (!buffer) return null;
    fs.writeFileSync(tmpPath, buffer);
    return tmpPath;
  } catch (error) {
    console.error("PDF download failed:", error);
    return null;
  }
}

function extractPdfTextFromTmp(tmpPath: string): string {
  let text = "";
  try {
    text = execSync(`pdftotext -l 10 "${tmpPath}" -`, { timeout: 10000, stdio: "pipe", maxBuffer: 512 * 1024 }).toString();
  } catch {}
  if (!text) {
    try {
      text = execSync(`pdfinfo "${tmpPath}"`, { timeout: 5000, stdio: "pipe" }).toString();
    } catch {}
  }
  return text.substring(0, 8000);
}

async function downloadPdfForProcessing(pdfUrl: string): Promise<{ tmpPath: string; thumbnail: string | null; text: string } | null> {
  const tmpPath = await downloadPdfToTmp(pdfUrl);
  if (!tmpPath) return null;
  try {
    const [thumbnail, text] = await Promise.all([
      extractPdfThumbnail(tmpPath),
      Promise.resolve(extractPdfTextFromTmp(tmpPath)),
    ]);
    return { tmpPath, thumbnail, text };
  } catch (error) {
    console.error("PDF processing failed:", error);
    return null;
  } finally {
    try { fs.unlinkSync(tmpPath); } catch {}
  }
}

function extractPdfTextFromLocal(pdfPath: string): string {
  try {
    return execSync(`pdftotext -l 10 "${pdfPath}" -`, { timeout: 15000, stdio: "pipe", maxBuffer: 512 * 1024 }).toString().substring(0, 8000);
  } catch {
    try {
      return execSync(`pdfinfo "${pdfPath}"`, { timeout: 5000, stdio: "pipe" }).toString().substring(0, 2000);
    } catch {
      return "";
    }
  }
}

function generatePlaceholderCover(title: string, author: string, sector: string, year: number | string): string | null {
  try {
    const brandColors: Record<string, { bg: string; accent: string; textAlt: string }> = {
      "kearney": { bg: "#003B5C", accent: "#1E90FF", textAlt: "#B0C4DE" },
      "bcg": { bg: "#006400", accent: "#32CD32", textAlt: "#90EE90" },
      "boston consulting": { bg: "#006400", accent: "#32CD32", textAlt: "#90EE90" },
      "mckinsey": { bg: "#00205B", accent: "#0066CC", textAlt: "#99CCFF" },
      "bain": { bg: "#CC0000", accent: "#FF4444", textAlt: "#FFB0B0" },
      "ey": { bg: "#2E2E38", accent: "#FFE600", textAlt: "#CCCCCC" },
      "ernst": { bg: "#2E2E38", accent: "#FFE600", textAlt: "#CCCCCC" },
      "pwc": { bg: "#D04A02", accent: "#EB8C00", textAlt: "#FFD4A8" },
      "deloitte": { bg: "#86BC25", accent: "#43B02A", textAlt: "#D4ED6B" },
      "kpmg": { bg: "#00338D", accent: "#0091DA", textAlt: "#99CCFF" },
    };
    const authorLower = (author || "").toLowerCase();
    const matchKey = Object.keys(brandColors).find(k => authorLower.includes(k));
    const colors = matchKey ? brandColors[matchKey] : { bg: "#1a1a2e", accent: "#4A90D9", textAlt: "#A0B4C8" };
    const darkerBg = colors.bg.replace(/[0-9a-f]{2}/gi, (h: string) => Math.max(0, parseInt(h, 16) - 30).toString(16).padStart(2, "0"));

    const safeTitle = (title || "Report").replace(/"/g, '\\"').replace(/'/g, "'");
    const titleLines = safeTitle.match(/.{1,25}(\s|$)/g)?.map((s: string) => s.trim()).filter(Boolean).slice(0, 3) || ["Report"];
    const titleText = titleLines.join("\\n");
    const safeAuthor = (author || "").replace(/"/g, '\\"');

    const filename = `thumb_gen_${crypto.randomUUID()}.png`;
    const filepath = path.join(uploadDir, filename);

    execSync(
      `magick -size 800x1067 gradient:"${colors.bg}-${darkerBg}" ` +
      `-fill white -font "DejaVu-Sans-Bold" -pointsize 34 -gravity NorthWest -annotate +50+120 "${titleText}" ` +
      `-fill "${colors.textAlt}" -font "DejaVu-Sans" -pointsize 20 -annotate +50+${120 + titleLines.length * 45 + 20} "${(sector || "").replace(/"/g, '\\"')}" ` +
      `-fill white -font "DejaVu-Sans-Bold" -pointsize 26 -annotate +50+900 "${safeAuthor}" ` +
      `-fill "${colors.textAlt}" -font "DejaVu-Sans" -pointsize 18 -annotate +50+940 "${year || ""}" ` +
      `-draw "fill ${colors.accent} rectangle 50,${120 + titleLines.length * 45 + 10} 750,${122 + titleLines.length * 45 + 10}" ` +
      `-draw "fill ${colors.accent} rectangle 50,860 750,862" ` +
      `"${filepath}"`,
      { timeout: 10000, stdio: "pipe" }
    );
    return `/uploads/${filename}`;
  } catch (error) {
    console.error("Placeholder cover generation failed:", error);
    return null;
  }
}

async function downloadAndStoreImage(imageUrl: string): Promise<string | null> {
  try {
    const res = await fetch(imageUrl);
    if (!res.ok) return null;
    const buffer = Buffer.from(await res.arrayBuffer());
    const ext = (res.headers.get("content-type") || "").includes("png") ? "png" : "jpg";
    const filename = `thumb_${crypto.randomUUID()}.${ext}`;
    const filepath = path.join(uploadDir, filename);
    fs.writeFileSync(filepath, buffer);
    await ensurePortraitThumbnail(filepath);
    return `/uploads/${filename}`;
  } catch (error) {
    console.error("Failed to download and store thumbnail:", error);
    return null;
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await seedDatabase();

  (async () => {
    try {
      const allReports = await storage.getReports();
      for (const report of allReports) {
        if (report.imageUrl && report.imageUrl.startsWith("http") && !report.imageUrl.startsWith("/")) {
          console.log(`Clearing expired external thumbnail for report: ${report.title}`);
          await storage.updateReport(report.id, { imageUrl: "" } as any);
        }
      }
    } catch (e) {
      console.error("Thumbnail cleanup error:", e);
    }
  })();

  app.use("/uploads", (req, res, next) => {
    const filePath = path.join(uploadDir, path.basename(req.path));
    if (!filePath.startsWith(uploadDir)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    next();
  }, express.static(uploadDir));

  app.get("/api/reports", async (req, res) => {
    try {
      const status = (req.query.status as string) || "approved";
      const search = req.query.search as string;
      
      if (search) {
        const results = await storage.searchReports(search);
        return res.json(results);
      }
      
      const results = await storage.getReports(status);
      res.json(results);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch reports" });
    }
  });

  app.get("/api/reports/all", requireAdmin, async (req, res) => {
    try {
      const results = await storage.getReports();
      res.json(results);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch reports" });
    }
  });

  app.get("/api/reports/:id", async (req, res) => {
    try {
      const report = await storage.getReportById(req.params.id);
      if (!report) {
        return res.status(404).json({ message: "Report not found" });
      }
      res.json(report);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch report" });
    }
  });

  app.post("/api/reports", async (req, res) => {
    try {
      if (!req.body.year || req.body.year === 0) {
        req.body.year = new Date().getFullYear();
      }
      const parsed = insertReportSchema.parse(req.body);
      const report = await storage.createReport(parsed);
      res.status(201).json(report);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid report data" });
    }
  });

  app.post("/api/reports/upload-pdf", requireAdmin, upload.single("pdf"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No PDF file uploaded" });
      }

      const pdfUrl = `/uploads/${req.file.filename}`;
      const originalName = req.file.originalname.replace(/\.pdf$/i, "").replace(/[-_]/g, " ");

      let title = originalName;
      let author = "";
      let sector = "";
      let subSector = "";
      let year = new Date().getFullYear();
      let reportType = "Thesis";
      let description = "";
      let imageUrl = "";

      const pdfText = extractPdfTextFromLocal(req.file.path);
      const aiInput = pdfText
        ? `PDF TEXT CONTENT (first pages):\n${pdfText}\n\nFilename: ${originalName}`
        : `Report filename: ${originalName}`;

      const [aiMetadata, pdfCover] = await Promise.all([
        extractMetadataWithAI(aiInput),
        extractPdfThumbnail(req.file.path),
      ]);
      if (aiMetadata) {
        title = aiMetadata.title || title;
        author = aiMetadata.author || author;
        sector = aiMetadata.sector || sector;
        subSector = aiMetadata.subSector || subSector;
        year = aiMetadata.year || year;
        reportType = aiMetadata.reportType || reportType;
        description = aiMetadata.description || description;
      }
      if (pdfCover) {
        imageUrl = pdfCover;
      }

      res.json({
        title,
        author,
        sector,
        subSector,
        year,
        reportType,
        description,
        imageUrl,
        sourceUrl: pdfUrl,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to process PDF" });
    }
  });

  const bulkUploadProgress: Record<string, { total: number; processed: number; succeeded: number; failed: number; results: Array<{ url: string; status: string; title?: string; error?: string }> }> = {};

  app.post("/api/reports/bulk-upload", requireAdmin, excelUpload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const XLSX = await import("xlsx");
      const workbook = XLSX.readFile(req.file.path);
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const rows: any[] = XLSX.utils.sheet_to_json(sheet, { defval: "" });

      const headers = Object.keys(rows[0] || {});
      let columnKey = headers.find(
        (k) => k.toLowerCase().includes("url") || k.toLowerCase().includes("link")
      );

      if (!columnKey && rows.length > 0) {
        const firstRow = rows[0];
        columnKey = headers.find((k) => {
          const val = String(firstRow[k]).trim();
          return val.startsWith("http://") || val.startsWith("https://");
        });
        if (!columnKey) {
          try { fs.unlinkSync(req.file.path); } catch {}
          return res.status(400).json({ message: "Could not find a column containing URLs. Make sure your spreadsheet has a column with header containing 'URL' or 'Link'." });
        }
      } else if (!columnKey) {
        try { fs.unlinkSync(req.file.path); } catch {}
        return res.status(400).json({ message: "The spreadsheet appears to be empty." });
      }

      const urls: string[] = rows
        .map((row) => String(row[columnKey!]).trim())
        .filter((u) => u.startsWith("http://") || u.startsWith("https://"));

      if (urls.length === 0) {
        try { fs.unlinkSync(req.file.path); } catch {}
        return res.status(400).json({ message: "No valid URLs found in the spreadsheet." });
      }

      const jobId = crypto.randomUUID();
      bulkUploadProgress[jobId] = { total: urls.length, processed: 0, succeeded: 0, failed: 0, results: [] };

      try { fs.unlinkSync(req.file.path); } catch {}

      res.json({ jobId, total: urls.length });

      (async () => {
        const job = bulkUploadProgress[jobId];
        for (const url of urls) {
          try {
            const parsed = new URL(url);
            if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Invalid protocol");
            const hostname = parsed.hostname.toLowerCase();
            if (hostname === "localhost" || hostname === "127.0.0.1") throw new Error("Internal URL");

            const isPdf = url.toLowerCase().match(/\.pdf(\?|#|$)/);
            let title = "", author = "", sector = "", subSector = "", year = new Date().getFullYear(), reportType = "Thesis", description = "", imageUrl = "";

            if (isPdf) {
              const urlPath = new URL(url).pathname;
              const filename = decodeURIComponent(urlPath.split("/").pop() || "").replace(/\.pdf$/i, "").replace(/[-_]+/g, " ").trim();
              let domain = "";
              try { domain = new URL(url).hostname.replace("www.", "").split(".")[0]; domain = domain.charAt(0).toUpperCase() + domain.slice(1); } catch {}

              const pdfResult = await downloadPdfForProcessing(url);
              const pdfText = pdfResult?.text || "";
              if (pdfResult?.thumbnail) imageUrl = pdfResult.thumbnail;

              const aiInput = pdfText
                ? `PDF TEXT CONTENT (first pages):\n${pdfText}\n\nFilename: ${filename}\nSource: ${domain}`
                : `PDF filename: ${filename}\nSource domain: ${domain}\nURL: ${url}`;
              const aiResult = await extractMetadataWithAI(aiInput);
              title = aiResult?.title || filename || url;
              author = aiResult?.author || domain || "";
              sector = aiResult?.sector || "";
              subSector = aiResult?.subSector || "";
              year = aiResult?.year || 0;
              reportType = aiResult?.reportType || "Thesis";
              description = aiResult?.description || "";
            } else {
              let fetchedTitle = "", fetchedDesc = "", ogImage = "";
              try {
                const response = await fetch(url, { signal: AbortSignal.timeout(15000), redirect: "follow", headers: { "User-Agent": "Mozilla/5.0" } });
                const html = await response.text();
                const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
                fetchedTitle = titleMatch?.[1]?.trim() || "";
                const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i) ||
                                  html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i);
                fetchedDesc = descMatch?.[1]?.trim() || "";
                const imgMatch = html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i);
                ogImage = imgMatch?.[1]?.trim() || "";
              } catch {}

              const aiText = `Title: ${fetchedTitle}\nDescription: ${fetchedDesc}\nURL: ${url}`;
              const aiResult = await extractMetadataWithAI(aiText);
              title = aiResult?.title || fetchedTitle || url;
              author = aiResult?.author || "";
              sector = aiResult?.sector || "";
              subSector = aiResult?.subSector || "";
              year = aiResult?.year || 0;
              reportType = aiResult?.reportType || "Thesis";
              description = aiResult?.description || fetchedDesc || "";

              if (ogImage) {
                const stored = await downloadAndStoreImage(ogImage);
                if (stored) imageUrl = stored;
              }
            }

            await storage.createReport({
              title, author, sector, subSector, year, reportType,
              description, sourceUrl: url, imageUrl,
              status: "approved", submittedBy: "Admin (bulk)",
            });

            job.succeeded++;
            job.results.push({ url, status: "success", title });
          } catch (err: any) {
            job.failed++;
            job.results.push({ url, status: "error", error: err.message || "Unknown error" });
          }
          job.processed++;
        }

        setTimeout(() => { delete bulkUploadProgress[jobId]; }, 30 * 60 * 1000);
      })();
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to process file" });
    }
  });

  app.get("/api/reports/bulk-upload/:jobId", requireAdmin, (req, res) => {
    const job = bulkUploadProgress[req.params.jobId];
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }
    res.json(job);
  });

  app.post("/api/reports/bulk-upload-sheets", requireAdmin, async (req, res) => {
    try {
      const { url } = req.body;
      if (!url) {
        return res.status(400).json({ message: "Google Sheets URL is required" });
      }

      const sheetsMatch = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
      if (!sheetsMatch) {
        return res.status(400).json({ message: "Invalid Google Sheets URL. It should look like: https://docs.google.com/spreadsheets/d/..." });
      }

      const sheetId = sheetsMatch[1];
      let gidParam = "";
      const gidMatch = url.match(/gid=(\d+)/);
      if (gidMatch) {
        gidParam = `&gid=${gidMatch[1]}`;
      }

      const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${gidParam}`;

      let csvText: string;
      try {
        const csvRes = await fetch(csvUrl, {
          signal: AbortSignal.timeout(15000),
          redirect: "follow",
          headers: { "User-Agent": "Mozilla/5.0" },
        });
        if (!csvRes.ok) {
          return res.status(400).json({ message: "Could not access the Google Sheet. Make sure it's set to 'Anyone with the link can view'." });
        }
        csvText = await csvRes.text();
      } catch {
        return res.status(400).json({ message: "Failed to fetch Google Sheet. Check the URL and make sure it's publicly accessible." });
      }

      const XLSX = await import("xlsx");
      const workbook = XLSX.read(csvText, { type: "string" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows: any[] = XLSX.utils.sheet_to_json(sheet, { defval: "" });

      if (rows.length === 0) {
        return res.status(400).json({ message: "The Google Sheet appears to be empty." });
      }

      const headers = Object.keys(rows[0]);
      let columnKey = headers.find(
        (k) => k.toLowerCase().includes("url") || k.toLowerCase().includes("link")
      );

      if (!columnKey) {
        columnKey = headers.find((k) => {
          const val = String(rows[0][k]).trim();
          return val.startsWith("http://") || val.startsWith("https://");
        });
      }

      if (!columnKey) {
        return res.status(400).json({ message: "Could not find a column containing URLs in the Google Sheet." });
      }

      const urls: string[] = rows
        .map((row) => String(row[columnKey!]).trim())
        .filter((u) => u.startsWith("http://") || u.startsWith("https://"));

      if (urls.length === 0) {
        return res.status(400).json({ message: "No valid URLs found in the Google Sheet." });
      }

      const jobId = crypto.randomUUID();
      bulkUploadProgress[jobId] = { total: urls.length, processed: 0, succeeded: 0, failed: 0, results: [] };

      res.json({ jobId, total: urls.length });

      (async () => {
        const job = bulkUploadProgress[jobId];
        for (const u of urls) {
          try {
            const parsed = new URL(u);
            if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Invalid protocol");

            const isPdf = u.toLowerCase().match(/\.pdf(\?|#|$)/);
            let title = "", author = "", sector = "", subSector = "", year = new Date().getFullYear(), reportType = "Thesis", description = "", imageUrl = "";

            if (isPdf) {
              const urlPath = new URL(u).pathname;
              const filename = decodeURIComponent(urlPath.split("/").pop() || "").replace(/\.pdf$/i, "").replace(/[-_]+/g, " ").trim();
              let domain = "";
              try { domain = new URL(u).hostname.replace("www.", "").split(".")[0]; domain = domain.charAt(0).toUpperCase() + domain.slice(1); } catch {}

              const pdfResult = await downloadPdfForProcessing(u);
              const pdfText = pdfResult?.text || "";
              if (pdfResult?.thumbnail) imageUrl = pdfResult.thumbnail;

              const aiInput = pdfText
                ? `PDF TEXT CONTENT (first pages):\n${pdfText}\n\nFilename: ${filename}\nSource: ${domain}`
                : `PDF filename: ${filename}\nSource domain: ${domain}\nURL: ${u}`;
              const aiResult = await extractMetadataWithAI(aiInput);
              title = aiResult?.title || filename || u;
              author = aiResult?.author || domain || "";
              sector = aiResult?.sector || "";
              subSector = aiResult?.subSector || "";
              year = aiResult?.year || 0;
              reportType = aiResult?.reportType || "Thesis";
              description = aiResult?.description || "";
            } else {
              let fetchedTitle = "", fetchedDesc = "", ogImage = "";
              try {
                const response = await fetch(u, { signal: AbortSignal.timeout(15000), redirect: "follow", headers: { "User-Agent": "Mozilla/5.0" } });
                const html = await response.text();
                const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
                fetchedTitle = titleMatch?.[1]?.trim() || "";
                const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i) ||
                                  html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i);
                fetchedDesc = descMatch?.[1]?.trim() || "";
                const imgMatch = html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i);
                ogImage = imgMatch?.[1]?.trim() || "";
              } catch {}

              const aiResult = await extractMetadataWithAI(`Title: ${fetchedTitle}\nDescription: ${fetchedDesc}\nURL: ${u}`);
              title = aiResult?.title || fetchedTitle || u;
              author = aiResult?.author || "";
              sector = aiResult?.sector || "";
              subSector = aiResult?.subSector || "";
              year = aiResult?.year || 0;
              reportType = aiResult?.reportType || "Thesis";
              description = aiResult?.description || fetchedDesc || "";

              if (ogImage) { const stored = await downloadAndStoreImage(ogImage); if (stored) imageUrl = stored; }
            }

            await storage.createReport({
              title, author, sector, subSector, year, reportType,
              description, sourceUrl: u, imageUrl,
              status: "approved", submittedBy: "Admin (sheets)",
            });

            job.succeeded++;
            job.results.push({ url: u, status: "success", title });
          } catch (err: any) {
            job.failed++;
            job.results.push({ url: u, status: "error", error: err.message || "Unknown error" });
          }
          job.processed++;
        }

        setTimeout(() => { delete bulkUploadProgress[jobId]; }, 30 * 60 * 1000);
      })();
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to process Google Sheet" });
    }
  });

  app.patch("/api/reports/:id", requireAdmin, async (req, res) => {
    try {
      const report = await storage.updateReport(req.params.id, req.body);
      if (!report) {
        return res.status(404).json({ message: "Report not found" });
      }
      res.json(report);
    } catch (error) {
      res.status(500).json({ message: "Failed to update report" });
    }
  });

  app.patch("/api/reports/:id/status", requireAdmin, async (req, res) => {
    try {
      const { status } = req.body;
      if (!["approved", "rejected", "pending"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      const report = await storage.updateReportStatus(req.params.id, status);
      if (!report) {
        return res.status(404).json({ message: "Report not found" });
      }
      res.json(report);
    } catch (error) {
      res.status(500).json({ message: "Failed to update report status" });
    }
  });

  app.delete("/api/reports/:id", requireAdmin, async (req, res) => {
    try {
      const success = await storage.deleteReport(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Report not found" });
      }
      res.json({ message: "Report deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete report" });
    }
  });

  app.post("/api/autofill", async (req, res) => {
    try {
      const { url } = req.body;
      if (!url) {
        return res.status(400).json({ message: "URL is required" });
      }

      try {
        const parsed = new URL(url);
        if (!["http:", "https:"].includes(parsed.protocol)) {
          return res.status(400).json({ message: "Only HTTP/HTTPS URLs are allowed" });
        }
        const hostname = parsed.hostname.toLowerCase();
        if (hostname === "localhost" || hostname === "127.0.0.1" || hostname === "0.0.0.0" || hostname.startsWith("10.") || hostname.startsWith("192.168.") || hostname.startsWith("172.") || hostname === "[::1]") {
          return res.status(400).json({ message: "Internal URLs are not allowed" });
        }
      } catch {
        return res.status(400).json({ message: "Invalid URL" });
      }

      const isDocSendUrl = /^https?:\/\/(www\.)?docsend\.com\/view\//.test(url);
      if (isDocSendUrl) {
        try {
          const dsResponse = await fetch(url, {
            headers: {
              "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
              "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            },
            redirect: "follow",
          });
          const dsHtml = await dsResponse.text();

          const senderMatch = dsHtml.match(/class=['"]contact-card_name[^'"]*['"][^>]*>\s*([^<]+)/);
          const senderName = senderMatch?.[1]?.trim() || "";
          const companyMatch = dsHtml.match(/class=['"]contact-card_description[^'"]*['"][^>]*>\s*([^<]+)/);
          const senderCompany = companyMatch?.[1]?.trim() || "";
          const thumbMatches = dsHtml.match(/thumb\/(\d+)/g);
          const pageCount = thumbMatches ? Math.max(...thumbMatches.map(t => parseInt(t.replace("thumb/", "")))) : 0;
          const configMatch = dsHtml.match(/window\.presentationConfig\s*=\s*(\{[^}]+\})/);
          let docId = "";
          let isPrompted = true;
          if (configMatch) {
            try {
              const config = JSON.parse(configMatch[1]);
              docId = config.documentId?.toString() || "";
              isPrompted = config.prompt !== false;
            } catch {}
          }

          const linkId = url.match(/\/view\/([a-zA-Z0-9]+)/)?.[1] || "";

          let thumbnailUrl = "";
          if (linkId) {
            try {
              const thumbResponse = await fetch(`https://docsend.com/view/${linkId}/thumb/1`, {
                headers: {
                  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                  "Referer": url,
                  "Cookie": dsResponse.headers.get("set-cookie") || "",
                },
                redirect: "follow",
              });
              if (thumbResponse.ok) {
                const thumbBuffer = Buffer.from(await thumbResponse.arrayBuffer());
                if (thumbBuffer.length > 1000) {
                  const thumbFilename = `docsend_${linkId}_cover.png`;
                  const thumbPath = path.join(uploadDir, thumbFilename);
                  fs.writeFileSync(thumbPath, thumbBuffer);
                  thumbnailUrl = `/uploads/${thumbFilename}`;
                }
              }
            } catch {}
          }

          const aiContext = [
            `DocSend document link: ${url}`,
            senderName ? `Shared by: ${senderName}` : "",
            senderCompany ? `Company/Organization: ${senderCompany}` : "",
            pageCount > 0 ? `Number of pages: ${pageCount}` : "",
            `Link ID: ${linkId}`,
          ].filter(Boolean).join("\n");

          const aiResult = await extractMetadataWithAI(aiContext);

          return res.json({
            title: aiResult?.title || "",
            author: aiResult?.author || senderCompany || senderName || "",
            sector: aiResult?.sector || "",
            subSector: aiResult?.subSector || "",
            year: aiResult?.year || 0,
            reportType: aiResult?.reportType || "Thesis",
            imageUrl: thumbnailUrl,
            description: aiResult?.description || "",
            ...(thumbnailUrl
              ? {}
              : {
                  error: isPrompted
                    ? "This DocSend document requires email access — thumbnail couldn't be extracted. Upload the PDF file directly to get the cover page."
                    : "Could not extract thumbnail from DocSend. Upload the PDF file directly to extract the cover.",
                }),
          });
        } catch (err: any) {
          console.error("DocSend autofill error:", err?.message);
          return res.json({
            title: "",
            author: "",
            sector: "",
            subSector: "",
            year: 0,
            reportType: "Thesis",
            imageUrl: "",
            description: "",
            error: "Failed to fetch DocSend document. Please fill in the details manually.",
          });
        }
      }

      const isPdfUrl = url.toLowerCase().match(/\.pdf(\?|#|$)/);
      if (isPdfUrl) {
        const urlPath = new URL(url).pathname;
        const filename = decodeURIComponent(urlPath.split("/").pop() || "").replace(/\.pdf$/i, "").replace(/[-_]+/g, " ").trim();
        let domain = "";
        try {
          domain = new URL(url).hostname.replace("www.", "").split(".")[0];
          domain = domain.charAt(0).toUpperCase() + domain.slice(1);
        } catch {}

        const tmpPath = await downloadPdfToTmp(url);
        if (!tmpPath) {
          const aiResult = await extractMetadataWithAI(`PDF filename: ${filename}\nSource domain: ${domain}\nURL: ${url}`);
          return res.json({
            title: aiResult?.title || filename || "",
            author: aiResult?.author || domain || "",
            sector: aiResult?.sector || "",
            subSector: aiResult?.subSector || "",
            year: aiResult?.year || 0,
            reportType: aiResult?.reportType || "Thesis",
            imageUrl: "",
            description: aiResult?.description || "",
            error: "Could not download PDF for thumbnail. Upload the PDF file directly to extract the cover.",
          });
        }

        const pdfText = extractPdfTextFromTmp(tmpPath);
        const aiInput = pdfText
          ? `PDF TEXT CONTENT (first pages):\n${pdfText}\n\nFilename: ${filename}\nSource: ${domain}`
          : `PDF filename: ${filename}\nSource domain: ${domain}\nURL: ${url}`;

        const [aiResult, thumbnail] = await Promise.all([
          extractMetadataWithAI(aiInput),
          extractPdfThumbnail(tmpPath),
        ]);
        try { fs.unlinkSync(tmpPath); } catch {}

        return res.json({
          title: aiResult?.title || filename || "",
          author: aiResult?.author || domain || "",
          sector: aiResult?.sector || "",
          subSector: aiResult?.subSector || "",
          year: aiResult?.year || 0,
          reportType: aiResult?.reportType || "Thesis",
          imageUrl: thumbnail || "",
          description: aiResult?.description || "",
          ...(thumbnail ? {} : { error: "PDF downloaded but thumbnail extraction failed. Upload the PDF file directly." }),
        });
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      try {
        const response = await fetch(url, {
          signal: controller.signal,
          redirect: "follow",
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.5",
            "Accept-Encoding": "identity",
          },
        });

        clearTimeout(timeout);

        if (!response.ok) {
          const tmpPath = await downloadPdfToTmp(url);
          if (tmpPath) {
            let domain = "";
            try { domain = new URL(url).hostname.replace("www.", "").split(".")[0]; domain = domain.charAt(0).toUpperCase() + domain.slice(1); } catch {}
            const pdfText = extractPdfTextFromTmp(tmpPath);
            const [aiResult, thumbnail] = await Promise.all([
              extractMetadataWithAI(pdfText ? `PDF TEXT CONTENT:\n${pdfText}\nSource: ${domain}` : `URL: ${url}\nDomain: ${domain}`),
              extractPdfThumbnail(tmpPath),
            ]);
            try { fs.unlinkSync(tmpPath); } catch {}
            return res.json({
              title: aiResult?.title || "",
              author: aiResult?.author || domain || "",
              sector: aiResult?.sector || "",
              subSector: aiResult?.subSector || "",
              year: aiResult?.year || 0,
              reportType: aiResult?.reportType || "Thesis",
              imageUrl: thumbnail || "",
              description: aiResult?.description || "",
              ...(thumbnail ? {} : { error: "PDF downloaded but thumbnail extraction failed. Upload the PDF file directly." }),
            });
          }
          let domain = "";
          try { domain = new URL(url).hostname.replace("www.", "").split(".")[0]; domain = domain.charAt(0).toUpperCase() + domain.slice(1); } catch {}
          const aiResult = await extractMetadataWithAI(`URL: ${url}\nDomain: ${domain}`);
          return res.json({
            title: aiResult?.title || "",
            author: aiResult?.author || domain || "",
            sector: aiResult?.sector || "",
            subSector: aiResult?.subSector || "",
            year: aiResult?.year || 0,
            reportType: aiResult?.reportType || "Thesis",
            imageUrl: "",
            description: aiResult?.description || "",
            error: "Could not download PDF for thumbnail. Upload the PDF file directly to extract the cover.",
          });
        }

        const contentType = response.headers.get("content-type") || "";
        if (contentType.includes("application/pdf")) {
          const urlPath = new URL(url).pathname;
          const filename = decodeURIComponent(urlPath.split("/").pop() || "").replace(/\.pdf$/i, "").replace(/[-_]+/g, " ").trim();
          let domain = "";
          try {
            domain = new URL(url).hostname.replace("www.", "").split(".")[0];
            domain = domain.charAt(0).toUpperCase() + domain.slice(1);
          } catch {}

          const tmpPath = await downloadPdfToTmp(url);
          if (!tmpPath) {
            const aiResult = await extractMetadataWithAI(`PDF filename: ${filename}\nSource domain: ${domain}\nURL: ${url}`);
            return res.json({
              title: aiResult?.title || filename || "",
              author: aiResult?.author || domain || "",
              sector: aiResult?.sector || "",
              subSector: aiResult?.subSector || "",
              year: aiResult?.year || 0,
              reportType: aiResult?.reportType || "Thesis",
              imageUrl: "",
              description: aiResult?.description || "",
              error: "Could not download PDF for thumbnail. Upload the PDF file directly to extract the cover.",
            });
          }

          const pdfText = extractPdfTextFromTmp(tmpPath);
          const aiInput = pdfText
            ? `PDF TEXT CONTENT (first pages):\n${pdfText}\n\nFilename: ${filename}\nSource: ${domain}`
            : `PDF filename: ${filename}\nSource domain: ${domain}\nURL: ${url}`;

          const [aiResult, thumbnail] = await Promise.all([
            extractMetadataWithAI(aiInput),
            extractPdfThumbnail(tmpPath),
          ]);
          try { fs.unlinkSync(tmpPath); } catch {}

          return res.json({
            title: aiResult?.title || filename || "",
            author: aiResult?.author || domain || "",
            sector: aiResult?.sector || "",
            subSector: aiResult?.subSector || "",
            year: aiResult?.year || 0,
            reportType: aiResult?.reportType || "Thesis",
            imageUrl: thumbnail || "",
            description: aiResult?.description || "",
            ...(thumbnail ? {} : { error: "PDF downloaded but thumbnail extraction failed. Upload the PDF file directly." }),
          });
        }

        const html = await response.text();
        const first100k = html.substring(0, 100000);

        const extractMeta = (property: string): string => {
          const patterns = [
            new RegExp(`<meta[^>]*property=["']${property}["'][^>]*content=["']([^"']*)["']`, "i"),
            new RegExp(`<meta[^>]*content=["']([^"']*)["'][^>]*property=["']${property}["']`, "i"),
            new RegExp(`<meta[^>]*name=["']${property}["'][^>]*content=["']([^"']*)["']`, "i"),
            new RegExp(`<meta[^>]*content=["']([^"']*)["'][^>]*name=["']${property}["']`, "i"),
          ];
          for (const pattern of patterns) {
            const match = first100k.match(pattern);
            if (match?.[1]) return match[1].trim();
          }
          return "";
        };

        let title = extractMeta("og:title") || extractMeta("twitter:title");
        if (!title) {
          const titleMatch = first100k.match(/<title[^>]*>([^<]*)<\/title>/i);
          if (titleMatch) title = titleMatch[1].trim();
        }

        let author = extractMeta("og:site_name") || extractMeta("article:author");
        if (!author) {
          try {
            const domain = new URL(url).hostname.replace("www.", "").split(".")[0];
            author = domain.charAt(0).toUpperCase() + domain.slice(1);
          } catch { author = ""; }
        }

        let imageUrl = extractMeta("og:image") || extractMeta("twitter:image");
        let description = extractMeta("og:description") || extractMeta("description");

        const sectorKeywords: Record<string, string[]> = {
          "Financial Services": ["fintech", "payment", "banking", "lending", "wealth", "neobank", "wallet", "capital market", "stock", "mutual fund"],
          "AI & Deeptech": ["ai", "artificial intelligence", "machine learning", "deep tech", "deeptech", "semiconductor", "quantum"],
          "Consumer Tech": ["consumer", "d2c", "ecommerce", "e-commerce", "gaming", "social"],
          "Healthcare": ["health", "medical", "pharma", "biotech", "telemedicine", "diagnostic", "hospital"],
          "Software": ["saas", "b2b", "enterprise", "cloud", "software", "cybersecurity"],
          "Climate & Sustainability": ["climate", "sustainability", "green", "carbon", "renewable", "clean"],
          "EV & Renewables": ["ev", "electric vehicle", "battery", "solar", "wind", "energy"],
          "Agritech": ["agri", "agriculture", "farming", "crop", "food supply"],
          "Education and Training": ["education", "edtech", "learning", "skill", "training"],
          "Content & Media": ["content", "media", "creator", "streaming", "entertainment"],
          "Industrials, Materials & Manufacturing": ["logistics", "supply chain", "warehouse", "manufacturing", "industrial", "steel", "chemical"],
          "Automobiles": ["automobile", "automotive", "vehicle", "car", "mobility"],
          "Real Estate": ["real estate", "proptech", "property", "housing", "construction"],
          "Insurance": ["insurance", "insurtech", "underwriting"],
          "Retail": ["retail", "store", "commerce", "shopping", "fmcg"],
          "India GDP": ["economy", "gdp", "macroeconomic", "fiscal", "monetary"],
          "Hospitality, QSR & Food": ["food", "restaurant", "hospitality", "hotel", "qsr", "foodtech"],
          "Venture Capital & Private Equity": ["venture capital", "private equity", "vc", "pe", "startup", "funding"],
          "Telecom": ["telecom", "5g", "broadband", "spectrum", "mobile network"],
          "Space & Aerospaces": ["space", "satellite", "aerospace", "launch vehicle", "isro"],
          "India Stack": ["upi", "aadhaar", "india stack", "digital public", "digilocker"],
          "Infrastructure & Security": ["infrastructure", "security", "defense", "border", "smart city"],
        };

        let sector = "";
        const searchText = `${title} ${description}`.toLowerCase();
        let maxMatches = 0;
        for (const [s, keywords] of Object.entries(sectorKeywords)) {
          const matches = keywords.filter(k => searchText.includes(k)).length;
          if (matches > maxMatches) {
            maxMatches = matches;
            sector = s;
          }
        }

        let subSector = "";
        let year = new Date().getFullYear();
        let reportType = "Thesis";
        const bodyText = first100k.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").substring(0, 3000);
        const [aiResult, localImg] = await Promise.all([
          extractMetadataWithAI(`Title: ${title}\nDescription: ${description}\nURL: ${url}\nPage content excerpt: ${bodyText}`),
          imageUrl && imageUrl.startsWith("http") ? downloadAndStoreImage(imageUrl) : Promise.resolve(null),
        ]);
        if (aiResult) {
          title = aiResult.title || title;
          author = aiResult.author || author;
          sector = aiResult.sector || sector;
          subSector = aiResult.subSector || "";
          year = aiResult.year || year;
          reportType = aiResult.reportType || reportType;
          if (aiResult.description) {
            description = aiResult.description;
          }
        }
        if (localImg) imageUrl = localImg;
        else if (imageUrl && imageUrl.startsWith("http")) imageUrl = "";

        res.json({
          title: title || "",
          author: author || "",
          sector: sector || "",
          subSector: subSector || "",
          year,
          reportType,
          imageUrl: imageUrl || "",
          description: description || "",
        });
      } catch (fetchError: any) {
        clearTimeout(timeout);
        console.error("Fetch error for URL:", url, "Error:", fetchError?.message || fetchError?.code || fetchError);
        if (fetchError.name === "AbortError") {
          return res.json({ title: "", author: "", sector: "", subSector: "", year: new Date().getFullYear(), reportType: "Thesis", imageUrl: "", description: "", error: "Request timed out" });
        }

        const tmpPath2 = await downloadPdfToTmp(url);
        if (tmpPath2) {
          let domain = "";
          try { domain = new URL(url).hostname.replace("www.", "").split(".")[0]; domain = domain.charAt(0).toUpperCase() + domain.slice(1); } catch {}
          const pdfText = extractPdfTextFromTmp(tmpPath2);
          const [aiResult, thumbnail] = await Promise.all([
            extractMetadataWithAI(pdfText ? `PDF TEXT CONTENT:\n${pdfText}\nSource: ${domain}` : `URL: ${url}\nDomain: ${domain}`),
            extractPdfThumbnail(tmpPath2),
          ]);
          try { fs.unlinkSync(tmpPath2); } catch {}
          return res.json({
            title: aiResult?.title || "",
            author: aiResult?.author || domain || "",
            sector: aiResult?.sector || "",
            subSector: aiResult?.subSector || "",
            year: aiResult?.year || 0,
            reportType: aiResult?.reportType || "Thesis",
            imageUrl: thumbnail || "",
            description: aiResult?.description || "",
            ...(thumbnail ? {} : { error: "Could not extract thumbnail. Upload the PDF file directly." }),
          });
        }

        let domain = "";
        try {
          domain = new URL(url).hostname.replace("www.", "").split(".")[0];
          domain = domain.charAt(0).toUpperCase() + domain.slice(1);
        } catch {}
        const aiResult = await extractMetadataWithAI(`URL: ${url}\nDomain: ${domain}`);
        if (aiResult && (aiResult.title || aiResult.description)) {
          return res.json({
            title: aiResult.title || "",
            author: aiResult.author || domain || "",
            sector: aiResult.sector || "",
            subSector: aiResult.subSector || "",
            year: aiResult.year || 0,
            reportType: aiResult.reportType || "Thesis",
            imageUrl: "",
            description: aiResult.description || "",
            error: "Could not download PDF for thumbnail. Upload the PDF file directly to extract the cover.",
          });
        }

        res.json({ title: "", author: domain || "", sector: "", subSector: "", year: new Date().getFullYear(), reportType: "Thesis", imageUrl: "", description: "", error: "Could not fetch the URL" });
      }
    } catch (error: any) {
      console.error("Autofill error:", error?.message || error);
      if (!res.headersSent) {
        res.json({ title: "", author: "", sector: "", subSector: "", year: new Date().getFullYear(), reportType: "Thesis", imageUrl: "", description: "", error: "Auto-fill failed" });
      }
    }
  });

  app.post("/api/contact", async (req, res) => {
    try {
      const parsed = insertContactSchema.parse(req.body);
      const submission = await storage.createContact(parsed);
      void sendContactEmails(submission);
      res.status(201).json(submission);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid contact data" });
    }
  });

  app.post("/api/coupon/validate", (req, res) => {
    const { couponCode } = req.body;
    const result = applyCoupon(couponCode);
    res.json({ ...result, basePrice: MEMBERSHIP_PRICE });
  });

  app.post("/api/orders", async (req, res) => {
    try {
      const parsed = insertOrderSchema.parse(req.body);
      const { amount, normalizedCode } = applyCoupon(parsed.couponCode);
      const order = await storage.createOrder({
        fullName: parsed.fullName,
        email: parsed.email,
        phone: parsed.phone ?? null,
        firm: parsed.firm ?? null,
        linkedinUrl: parsed.linkedinUrl ?? null,
        reason: parsed.reason ?? null,
        couponCode: normalizedCode,
        amount,
        status: "reserved",
      });
      void sendOrderEmails(order);
      res.status(201).json(order);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid order data" });
    }
  });

  app.post("/api/admin/login", (req, res) => {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }
    if (isAdminEmail(email)) {
      req.session.adminEmail = email.toLowerCase().trim();
      res.json({ success: true, email: email.toLowerCase().trim() });
    } else {
      res.status(401).json({ message: "This email is not authorized for admin access" });
    }
  });

  app.post("/api/admin/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ success: true });
    });
  });

  app.get("/api/admin/session", (req, res) => {
    if (req.session?.adminEmail) {
      res.json({ authenticated: true, email: req.session.adminEmail });
    } else {
      res.json({ authenticated: false });
    }
  });

  app.get("/api/admin/check-ai", (_req, res) => {
    res.json({ available: !!getOpenAIKey() });
  });

  app.post("/api/reports/:id/generate-thumbnail", requireAdmin, async (req, res) => {
    try {
      const report = await storage.getReportById(req.params.id);
      if (!report) return res.status(404).json({ message: "Report not found" });

      const imageUrl = generatePlaceholderCover(report.title || "Report", report.author || "", report.sector || "", report.year || "");
      if (!imageUrl) return res.status(500).json({ message: "Failed to generate cover image" });

      await storage.updateReport(report.id, { imageUrl });
      res.json({ imageUrl });
    } catch (error: any) {
      console.error("Thumbnail generation failed:", error);
      res.status(500).json({ message: error.message || "Failed to generate thumbnail" });
    }
  });

  app.post("/api/ai-search", async (req, res) => {
    try {
      const { query, history } = req.body;
      if (!query || typeof query !== "string" || query.trim().length === 0) {
        return res.status(400).json({ message: "Query is required" });
      }

      if (!getOpenAIKey()) {
        return res.status(503).json({ message: "AI search is not available" });
      }

      const allReports = await storage.getReports("approved");
      const reportContext = allReports.map((r) => ({
        id: r.id,
        title: r.title,
        author: r.author,
        sector: r.sector,
        subSector: r.subSector,
        year: r.year,
        reportType: r.reportType,
        description: r.description,
        sourceUrl: r.sourceUrl,
      }));

      const conversationHistory: { role: string; content: string }[] = [];
      if (Array.isArray(history)) {
        for (const msg of history.slice(-10)) {
          if (msg.role === "user" || msg.role === "assistant") {
            conversationHistory.push({ role: msg.role, content: msg.content });
          }
        }
      }

      const messages = [
        {
          role: "system",
          content: `You are Oceans AI, the intelligent research assistant for Oceans — India's most curated invite-only VC/PE community of ~400 members from 350+ funds. You help users find deep insights about Indian markets, industries, sectors, and investment trends based on research reports in the Oceans library.

Your task:
1. Answer the user's question thoroughly using the report data provided below. Extract every relevant data point, trend, statistic, and insight from the reports.
2. Be specific, analytical, and professional. Write like a senior VC analyst preparing a detailed briefing.
3. Cite reports by title and author when referencing their insights.
4. Structure your response with clear sections using ### headers, bullet points, and bold text for key numbers/findings.
5. If the user asks a follow-up question, use the conversation history to maintain context and build upon previous answers.
6. If no reports match the query, say so honestly and suggest related topics from the available reports.
7. Provide detailed, comprehensive answers — aim for 300-600 words. Include specific data points, market sizes, growth rates, key players, and actionable insights when available.
8. When multiple reports cover a topic, synthesize insights across them for a richer answer.
9. End with a brief takeaway or "So what?" insight that a VC professional would find actionable.

Available reports in the Oceans library:
${JSON.stringify(reportContext, null, 1)}`,
        },
        ...conversationHistory,
        {
          role: "user",
          content: query.trim(),
        },
      ];

      const response = await openaiChatCompletion(messages, { max_tokens: 2000 });

      const answer = response.choices[0].message.content || "";

      const answerLower = answer.toLowerCase();
      const queryLower = query.toLowerCase();
      const citedReports = allReports.filter((r) => {
        const titleInAnswer = answerLower.includes(r.title.toLowerCase());
        const titleRelevant = r.title.toLowerCase().split(" ").some((word) => word.length > 3 && queryLower.includes(word));
        const sectorMatch = r.sector.toLowerCase().split(" ").some((word) => word.length > 2 && queryLower.includes(word));
        const subSectorMatch = r.subSector && r.subSector.toLowerCase().split(" ").some((word) => word.length > 3 && queryLower.includes(word));
        return titleInAnswer || titleRelevant || sectorMatch || subSectorMatch;
      }).slice(0, 6);

      res.json({
        answer,
        sources: citedReports.map((r) => ({
          id: r.id,
          title: r.title,
          author: r.author,
          sector: r.sector,
          year: r.year,
          imageUrl: r.imageUrl,
        })),
      });
    } catch (error: any) {
      console.error("AI search error:", error?.message || error);
      res.status(500).json({ message: "AI search failed. Please try again." });
    }
  });

  return httpServer;
}
