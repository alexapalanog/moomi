import type { Ingredient, LaunchInput, LaunchResult, PricingTier, PriorityAction } from './types';
import { demoProducts, demoIngredients } from './data';

// ─── Reorder Engine ────────────────────────────────────────────────────────

export function calcDaysRemaining(ing: Ingredient): number {
  if (ing.dailyUsage <= 0) return 999;
  return Math.floor(ing.currentStock / ing.dailyUsage);
}

export function calcReorderDate(ing: Ingredient): string {
  const daysLeft = calcDaysRemaining(ing);
  const bufferDays = ing.leadTimeDays + 1; // +1 safety buffer
  const reorderInDays = Math.max(0, daysLeft - bufferDays);
  const d = new Date();
  d.setDate(d.getDate() + reorderInDays);
  return d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function calcReorderQty(ing: Ingredient): number {
  // Order up to maxStock, accounting for what arrives after lead time
  const usageDuringLead = ing.dailyUsage * ing.leadTimeDays;
  const needed = ing.maxStock - (ing.currentStock - usageDuringLead);
  return Math.max(0, Math.ceil(needed));
}

export function getStockStatus(ing: Ingredient): Ingredient['status'] {
  const days = calcDaysRemaining(ing);
  if (days <= ing.leadTimeDays) return 'critical';
  if (ing.currentStock <= ing.minStock) return 'low';
  return 'ok';
}

// ─── Launch Calculator ─────────────────────────────────────────────────────

export function calcLaunch(input: LaunchInput): LaunchResult {
  const totalIngredientCost = input.ingredients.reduce(
    (sum, i) => sum + i.cost * i.quantity, 0
  );
  const costPerServing = totalIngredientCost / Math.max(1, input.servingYield);

  const difficultyMultiplier = { easy: 1, medium: 1.15, hard: 1.3 }[input.prepDifficulty];
  const adjustedCost = costPerServing * difficultyMultiplier;

  const tiers: PricingTier[] = [
    buildTier('Budget-Friendly', adjustedCost, 2.2, input.expectedDailySales),
    buildTier('Sweet Spot', adjustedCost, 2.8, input.expectedDailySales),
    buildTier('Premium', adjustedCost, 3.5, input.expectedDailySales),
  ];

  // Recommendation logic
  const sweetSpot = tiers[1];
  let recommendation: LaunchResult['recommendation'] = 'test';
  let recommendationLabel = 'Run a small test batch first';

  if (sweetSpot.monthlyProfit > 15000 && sweetSpot.margin > 60) {
    recommendation = 'full-launch';
    recommendationLabel = 'Go for it — full launch recommended';
  } else if (sweetSpot.monthlyProfit > 6000 || input.expectedDailySales > 20) {
    recommendation = 'limited';
    recommendationLabel = 'Try as a limited-time offer first';
  }

  return { costPerServing: adjustedCost, pricingTiers: tiers, recommendation, recommendationLabel };
}

function buildTier(
  label: PricingTier['label'],
  cost: number,
  multiplier: number,
  dailySales: number
): PricingTier {
  const price = Math.ceil((cost * multiplier) / 5) * 5; // round to nearest 5
  const margin = ((price - cost) / price) * 100;
  const breakEvenQty = Math.ceil(cost / (price - cost) * 10); // based on fixed overhead proxy
  const monthlyProfit = (price - cost) * dailySales * 30;
  return { label, price, margin, breakEvenQty, monthlyProfit };
}

// ─── Weekly Priority Engine ────────────────────────────────────────────────

export function generatePriorities(): PriorityAction[] {
  const actions: PriorityAction[] = [];

  // Reorder alerts from ingredient data
  demoIngredients.forEach(ing => {
    const days = calcDaysRemaining(ing);
    if (days <= 5 || ing.currentStock <= ing.minStock) {
      actions.push({
        id: `reorder-${ing.id}`,
        type: 'reorder',
        title: `Reorder ${ing.name}`,
        description: `Only ${days} day${days !== 1 ? 's' : ''} of stock left. Reorder ${calcReorderQty(ing)} ${ing.unit} from ${ing.supplier}.`,
        score: days <= 2 ? 95 : 80,
        budgetImpact: ing.costPerUnit > 500 ? 'high' : 'low',
        demandSignal: 'high',
        urgency: days <= 2 ? 'high' : 'medium',
      });
    }
  });

  // Push top trending products
  demoProducts
    .filter(p => p.suggestion === 'push' && p.trendScore > 70)
    .slice(0, 2)
    .forEach(p => {
      actions.push({
        id: `push-${p.id}`,
        type: 'trend',
        title: `Push ${p.name}`,
        description: `Trending up with ${p.trendScore}/100 trend score. Feature on menu board and social.`,
        score: p.trendScore,
        budgetImpact: 'low',
        demandSignal: 'high',
        urgency: 'medium',
      });
    });

  // Stop low performers
  demoProducts
    .filter(p => p.suggestion === 'stop')
    .forEach(p => {
      actions.push({
        id: `stop-${p.id}`,
        type: 'reprice',
        title: `Review ${p.name}`,
        description: `Low sales (${p.weeklySales}/wk) and falling trend. Consider repricing or removing.`,
        score: 55,
        budgetImpact: 'low',
        demandSignal: 'low',
        urgency: 'low',
      });
    });

  // Bundle opportunity
  actions.push({
    id: 'bundle-americano-croissant',
    type: 'combo',
    title: 'Launch Americano + Croissant Bundle',
    description: '142 customers already buy these together. A ₱175 bundle could boost average order value.',
    score: 72,
    budgetImpact: 'low',
    demandSignal: 'high',
    urgency: 'medium',
  });

  return actions.sort((a, b) => b.score - a.score).slice(0, 6);
}
