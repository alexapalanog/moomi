import { generateObject } from 'ai';
import { openrouter, ANALYSIS_MODEL, z } from '@/lib/llm';
import { NextRequest, NextResponse } from 'next/server';
import type { LaunchInput } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body: { input: LaunchInput; costPerServing: number } = await req.json();
    const { input, costPerServing } = body;

    const ingredientList = input.ingredients
      .map(i => `${i.name}: ${i.quantity}${i.unit} @ ₱${i.cost}`)
      .join(', ');

    const { object } = await generateObject({
      model: openrouter(ANALYSIS_MODEL),
      schema: z.object({
        pros: z.array(z.string()).min(2).max(4),
        cons: z.array(z.string()).min(2).max(3),
        marketTip: z.string(),
        suggestedVariants: z.array(z.string()).min(2).max(3),
        trendVerdict: z.string(),
      }),
      prompt: `You are a food business advisor for small Philippine cafés, milk tea shops, and dessert shops.
A shop owner wants to launch a new product. Give them practical, plain-language advice.

Product: ${input.name}
Category: ${input.category}
Ingredients: ${ingredientList}
Cost per serving: ₱${costPerServing.toFixed(2)}
Prep difficulty: ${input.prepDifficulty}
Target customer: ${input.targetCustomer}
Expected daily sales: ${input.expectedDailySales} servings

Respond with:
- pros: 2–4 short business advantages of launching this product
- cons: 2–3 honest risks or challenges
- marketTip: One actionable marketing tip specific to this product
- suggestedVariants: 2–3 simple product variations that could expand sales
- trendVerdict: One sentence on whether this product fits current food trends in the Philippines

Keep all text short, practical, and jargon-free. Write for a non-technical café owner.`,
    });

    return NextResponse.json(object);
  } catch (err) {
    console.error('[AI launch-insights]', err);
    return NextResponse.json({ error: 'AI analysis unavailable' }, { status: 500 });
  }
}
