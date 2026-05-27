import { createHash } from "node:crypto";

export type ExtractedDocument = Readonly<{
  title: string;
  url: string;
  content: string;
  publishedAt?: Date;
}>;

function decodeEntities(value: string): string {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", "\"")
    .replaceAll("&#39;", "'");
}

function stripCdata(value: string): string {
  return value.replace(/^<!\[CDATA\[/u, "").replace(/\]\]>$/u, "");
}

export function normalizeText(value: string): string {
  return decodeEntities(value)
    .replace(/\r\n?/gu, "\n")
    .replace(/[ \t\f\v]+/gu, " ")
    .replace(/\n[ \t]+/gu, "\n")
    .replace(/[ \t]+\n/gu, "\n")
    .replace(/\n{2,}/gu, "\n")
    .trim();
}

export function createContentHash(content: string): string {
  const normalized = normalizeText(content).replace(/\s+/gu, " ");
  return createHash("sha256").update(normalized).digest("hex");
}

export function parseRssDocuments(xml: string, sourceUrl: string): ExtractedDocument[] {
  const itemMatches = Array.from(xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/giu));

  return itemMatches
    .map((match) => parseRssItem(match[1], sourceUrl))
    .filter((item): item is ExtractedDocument => item !== null);
}

export function extractHtmlDocument(
  html: string,
  sourceUrl: string
): ExtractedDocument {
  const title = normalizeText(
    extractFirstTagValue(html, "title") ??
      extractFirstTagValue(html, "h1") ??
      sourceUrl
  );
  const bodyHtml = extractFirstTagValue(html, "body") ?? html;
  const cleanedHtml = bodyHtml
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/giu, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/giu, " ")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/giu, " ")
    .replace(/<(h[1-6]|p|li|br|div|section|article)\b[^>]*>/giu, "\n")
    .replace(/<\/(h[1-6]|p|li|div|section|article)>/giu, "\n")
    .replace(/<[^>]+>/gu, " ");
  const bodyText = normalizeText(cleanedHtml);

  return {
    title,
    url: sourceUrl,
    content: removeDuplicateTitle(title, bodyText)
  };
}

export function looksLikeRss(contentType: string, body: string): boolean {
  const lowerContentType = contentType.toLowerCase();
  if (
    lowerContentType.includes("rss") ||
    lowerContentType.includes("xml") ||
    lowerContentType.includes("atom")
  ) {
    return true;
  }

  return /<(rss|feed)\b/iu.test(body);
}

function parseRssItem(itemXml: string, sourceUrl: string): ExtractedDocument | null {
  const title = normalizeText(extractFirstTagValue(itemXml, "title") ?? "");
  const link = normalizeText(
    extractFirstTagValue(itemXml, "link") ??
      extractFirstTagValue(itemXml, "guid") ??
      sourceUrl
  );
  const description = normalizeText(
    stripHtml(extractFirstTagValue(itemXml, "description") ?? "")
  );
  const publishedText =
    extractFirstTagValue(itemXml, "pubDate") ??
    extractFirstTagValue(itemXml, "published") ??
    extractFirstTagValue(itemXml, "updated");
  const publishedAt = parseOptionalDate(publishedText);

  if (!title && !description) return null;

  return {
    title: title || link,
    url: link || sourceUrl,
    publishedAt,
    content: normalizeText([title, description].filter(Boolean).join("\n"))
  };
}

function extractFirstTagValue(input: string, tagName: string): string | undefined {
  const match = new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "iu").exec(
    input
  );
  if (!match) return undefined;

  return stripCdata(decodeEntities(match[1])).trim();
}

function stripHtml(input: string): string {
  return input
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/giu, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/giu, " ")
    .replace(/<[^>]+>/gu, " ");
}

function parseOptionalDate(value: string | undefined): Date | undefined {
  if (!value) return undefined;

  const date = new Date(normalizeText(value));
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function removeDuplicateTitle(title: string, content: string): string {
  const normalizedContent = normalizeText(content);
  if (!normalizedContent.startsWith(`${title}\n${title}`)) {
    return normalizedContent;
  }

  return normalizeText(`${title}\n${normalizedContent.slice(title.length * 2 + 2)}`);
}
