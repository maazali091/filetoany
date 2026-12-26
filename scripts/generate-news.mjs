import fs from 'fs';
import path from 'path';
import Parser from 'rss-parser';
import { GoogleGenAI } from '@google/genai';

const POSTS_DIR = path.join(process.cwd(), 'src', 'content', 'posts');
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.error('❌ GEMINI_API_KEY .env mein nahi mili!');
  process.exit(1);
}

// 1) RSS feeds se trending headlines lao
const parser = new Parser();
const feeds = [
  'https://news.ycombinator.com/rss',
  'https://www.theverge.com/rss/index.xml',
  'https://feeds.bbci.co.uk/news/technology/rss.xml',
  'https://techcrunch.com/feed/',
];

let headlines = [];
for (const url of feeds) {
  try {
    const feed = await parser.parseURL(url);
    headlines.push(
      ...feed.items.slice(0, 5).map(item => item.title).filter(Boolean)
    );
  } catch (err) {
    console.warn(`⚠️ Feed skip hui: ${url}`);
  }
}

headlines = [...new Set(headlines)];

if (headlines.length === 0) {
  console.log('Koi headline nahi mili, exit.');
  process.exit(0);
}

// 2) Gemini setup with retry + fallback
const ai = new GoogleGenAI({
  apiKey: GEMINI_API_KEY,
  httpOptions: {
    timeout: 120000,
    retryOptions: {
      attempts: 3,
      httpStatusCodes: [408, 429, 500, 502, 503, 504],
      initialDelay: 2,
      maxDelay: 30,
    },
  },
});

const MODELS = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-2.5-flash', 'gemini-3.1-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.5-flash-lite', ];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function generateWithFallback(prompt) {
  for (const model of MODELS) {
    console.log(`🔄 Try model: ${model}`);
    try {
      const res = await ai.interactions.create({
        model,
        input: prompt,
      });
      console.log(`✅ ${model} se article mil gaya`);
      return res.output_text;
    } catch (err) {
      console.warn(`⚠️ ${model} fail: ${err.message}`);
      if (String(err.message).includes('503') || String(err.message).includes('429')) {
        await sleep(4000);
      }
    }
  }
  throw new Error('Sab Gemini models fail ho gaye (high demand/quota).');
}

const today = new Date().toISOString().split('T')[0];

const prompt = `
You are a tech writer for FileToAny.tools (a free online file conversion & PDF/HEIC/WebP/audio tools website).

Below are today's trending technology headlines:
${headlines.join('\n')}

Task:
1. Pick ONE most useful/trending technology, file-conversion, or digital productivity topic from these headlines.
2. Write a practical, helpful English article (350-500 words) relevant to tech users / file tools / productivity.
3. Use Markdown headings (##), bullet points, and short hashtags at the end of some paragraphs like #TechNews #Productivity #FileTools.
4. Include a relevant CTA link at the end, e.g. [Explore free tools →](/).

OUTPUT RULES:
- Return ONLY raw Markdown. Do NOT wrap in \`\`\`markdown code blocks.
- Start directly with the exact YAML frontmatter fields below:
---
title: "Catchy SEO title here"
description: "One sentence meta description under 160 characters."
date: "${today}"
author: "Maaz Ali"
keywords: ["keyword1", "keyword2", "keyword3", "keyword4"]
---

(Then the Markdown article body)
`;

try {
  const rawContent = await generateWithFallback(prompt);

  let content = rawContent
    .trim()
    .replace(/^```(?:markdown|md)?\s*/i, '')
    .replace(/```$/i, '')
    .trim();

  // 3) Markdown file save karo
  const slug = `daily-tech-news-${today}`;
  const filePath = path.join(POSTS_DIR, `${slug}.md`);
  fs.writeFileSync(filePath, content, 'utf-8');
  console.log(`✅ Daily news post generate ho gaya: ${filePath}`);
} catch (err) {
  console.error('❌ Error:', err.message);
  process.exit(1);
}