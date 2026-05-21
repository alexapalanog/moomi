import { generateObject } from 'ai';
import { openrouter, ANALYSIS_MODEL, z } from '@/lib/llm';
import { NextRequest, NextResponse } from 'next/server';
import type { PriorityAction } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const { actions }: { actions: PriorityAction[] } = await req.json();

    const actionList = actions
      .map((a, i) => `${i + 1}. [${a.type.toUpperCase()}] ${a.title}: ${a.description} (urgency: ${a.urgency}, budget: ${a.budgetImpact})`)
      .join('\n');

    const { object } = await generateObject({
      model: openrouter(ANALYSIS_MODEL),
      schema: z.object({
        weekSummary: z.string(),
        topAction: z.string(),
        actionNarratives: z.array(
          z.object({ id: z.string(), narrative: z.string() })
        ).min(1),
        motivationalClose: z.string(),
      }),
      prompt: `You are a friendly food business advisor. A café owner is checking what to focus on this week.

Here are the top priorities identified by the system:
${actionList}

Provide:
- weekSummary: 2–3 sentences summarizing the week's situation in plain, encouraging language
- topAction: The single most important thing to do TODAY (1 sentence, start with an action verb)
- actionNarratives: For each action (use its list number as 'id'), write a 1-sentence plain-English narrative explaining WHY it matters for the business
- motivationalClose: A short, warm closing message (1–2 sentences) to keep the owner motivated

Tone: warm, practical, like advice from a trusted business mentor. Not corporate. Not AI-sounding.`,
    });

    return NextResponse.json(object);
  } catch (err) {
    console.error('[AI weekly-plan]', err);
    return NextResponse.json({ error: 'AI analysis unavailable' }, { status: 500 });
  }
}
