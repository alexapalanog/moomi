import { generateObject } from 'ai';
import { openrouter, ANALYSIS_MODEL, z } from '@/lib/llm';
import { NextRequest, NextResponse } from 'next/server';
import type { Product } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const { products }: { products: Product[] } = await req.json();

    const productList = products
      .map(p => `${p.name}: ₱${p.sellingPrice}, margin ${p.margin.toFixed(1)}%, ${p.weeklySales} sales/wk, trend ${p.trend} (score ${p.trendScore})`)
      .join('\n');

    const { object } = await generateObject({
      model: openrouter(ANALYSIS_MODEL),
      schema: z.object({
        summary: z.string(),
        topPick: z.string(),
        dropCandidate: z.string(),
        weeklyFocus: z.string(),
        productAdvice: z.array(
          z.object({ name: z.string(), advice: z.string() })
        ).min(2).max(5),
      }),
      prompt: `You are a food business advisor helping a Philippine café owner understand their weekly sales.

Here are this week's products and sales data:
${productList}

Give practical, plain-language advice:
- summary: 1–2 sentences on overall performance this week
- topPick: Which product to feature/push this week and why (1 sentence)
- dropCandidate: Which product to consider removing or repricing and why (1 sentence)
- weeklyFocus: The single most important thing to do this week for revenue (1 sentence)
- productAdvice: For 2–5 specific products, a short actionable advice (not just "push more")

Write for a non-technical owner. Be specific, not generic.`,
    });

    return NextResponse.json(object);
  } catch (err) {
    console.error('[AI sales-analysis]', err);
    return NextResponse.json({ error: 'AI analysis unavailable' }, { status: 500 });
  }
}
