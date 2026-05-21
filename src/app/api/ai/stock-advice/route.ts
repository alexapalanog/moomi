import { generateObject } from 'ai';
import { openrouter, ANALYSIS_MODEL, z } from '@/lib/llm';
import { NextRequest, NextResponse } from 'next/server';
import type { Ingredient } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const { ingredients }: { ingredients: Ingredient[] } = await req.json();

    const atRisk = ingredients.filter(i => i.status === 'critical' || i.status === 'low');
    const ingredientList = atRisk
      .map(i => `${i.name}: ${i.currentStock}${i.unit} left, ${Math.floor(i.currentStock / Math.max(i.dailyUsage, 0.01))} days remaining, supplier: ${i.supplier}, lead time: ${i.leadTimeDays}d${i.seasonalRisk ? `, seasonal risk: ${i.seasonalRisk}` : ''}`)
      .join('\n');

    if (!ingredientList) {
      return NextResponse.json({ summary: 'All ingredients are well-stocked. No urgent reorders needed this week.', tips: [] });
    }

    const { object } = await generateObject({
      model: openrouter(ANALYSIS_MODEL),
      schema: z.object({
        summary: z.string(),
        urgentItems: z.array(z.string()).min(1),
        wasteTip: z.string(),
        seasonalWarning: z.string().optional(),
        tips: z.array(z.string()).min(1).max(3),
      }),
      prompt: `You are a food business advisor helping a Philippine café owner manage their ingredient stock.

These ingredients are running low or at risk:
${ingredientList}

Provide:
- summary: 1–2 sentences on the overall stock situation
- urgentItems: List the ingredient names that need to be ordered TODAY or within 24 hours
- wasteTip: One specific tip to reduce waste with the current low-stock ingredients
- seasonalWarning: If any ingredient has a seasonal risk, give a 1-sentence price warning (optional)
- tips: 1–3 practical tips for better stock management specific to these ingredients

Write plainly for a non-technical café owner. Be specific about the ingredients mentioned.`,
    });

    return NextResponse.json(object);
  } catch (err) {
    console.error('[AI stock-advice]', err);
    return NextResponse.json({ error: 'AI analysis unavailable' }, { status: 500 });
  }
}
