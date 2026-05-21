import { generateObject } from 'ai';
import { openrouter, ANALYSIS_MODEL, z } from '@/lib/llm';
import { NextRequest, NextResponse } from 'next/server';
import type { ComboSuggestion } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const { combos }: { combos: ComboSuggestion[] } = await req.json();

    const comboList = combos
      .map(c => `${c.productA} + ${c.productB}: bought together ${c.frequency}x, ${c.confidence}% confidence, saved ₱${c.saving} at ₱${c.suggestedBundlePrice}`)
      .join('\n');

    const { object } = await generateObject({
      model: openrouter(ANALYSIS_MODEL),
      schema: z.object({
        topComboInsight: z.string(),
        bundleNames: z.array(
          z.object({ combo: z.string(), suggestedName: z.string(), pitch: z.string() })
        ).min(1).max(4),
        staffScript: z.string(),
        menuBoardTip: z.string(),
      }),
      prompt: `You are a food business advisor helping a Philippine café boost their average order value through smart combos.

Here are their top product combos (bought together data):
${comboList}

Provide:
- topComboInsight: 1–2 sentences on the biggest combo opportunity
- bundleNames: For each combo, suggest a catchy Filipino/English bundle name and a 1-sentence customer pitch
- staffScript: A short, natural script cashiers can say to upsell (e.g. "Would you like to add...")
- menuBoardTip: One tip on how to display these combos on the menu board or counter

Keep it fun, natural, and Filipino-friendly. Write for café staff and owners.`,
    });

    return NextResponse.json(object);
  } catch (err) {
    console.error('[AI combo-insights]', err);
    return NextResponse.json({ error: 'AI analysis unavailable' }, { status: 500 });
  }
}
