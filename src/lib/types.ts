// ─── Ingredient & Stock ────────────────────────────────────────────────────

export type StockStatus = 'ok' | 'low' | 'critical' | 'expired';

export interface Ingredient {
  id: string;
  name: string;
  category: string;
  currentStock: number;
  unit: string;
  minStock: number;
  maxStock: number;
  costPerUnit: number;
  supplier: string;
  leadTimeDays: number;
  shelfLifeDays: number;
  dailyUsage: number;
  status: StockStatus;
  lastOrdered?: string;
  seasonalRisk?: string;
}

export interface Supplier {
  id: string;
  name: string;
  category: string;
  reliability: number; // 0-100
  avgLeadDays: number;
  priceChange30d: number; // % change
  lastDeliveryOnTime: boolean;
  contact: string;
}

// ─── Recipe & Product ──────────────────────────────────────────────────────

export interface RecipeIngredient {
  ingredientId: string;
  quantity: number;
  unit: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  sellingPrice: number;
  costPerServing: number;
  margin: number; // %
  weeklySales: number;
  weeklyRevenue: number;
  trend: 'up' | 'down' | 'stable';
  trendScore: number; // 0-100
  recipe: RecipeIngredient[];
  status: 'active' | 'seasonal' | 'testing' | 'discontinued';
  suggestion?: 'push' | 'improve' | 'bundle' | 'reprice' | 'stop';
}

// ─── Launch Calculator ─────────────────────────────────────────────────────

export interface LaunchInput {
  name: string;
  category: string;
  ingredients: { name: string; cost: number; quantity: number; unit: string }[];
  servingYield: number;
  prepDifficulty: 'easy' | 'medium' | 'hard';
  targetCustomer: string;
  expectedDailySales: number;
}

export interface PricingTier {
  label: 'Budget-Friendly' | 'Sweet Spot' | 'Premium';
  price: number;
  margin: number;
  breakEvenQty: number;
  monthlyProfit: number;
}

export interface LaunchResult {
  costPerServing: number;
  pricingTiers: PricingTier[];
  recommendation: 'test' | 'limited' | 'full-launch';
  recommendationLabel: string;
  aiInsights?: LaunchAIInsights;
}

export interface LaunchAIInsights {
  pros: string[];
  cons: string[];
  marketTip: string;
  suggestedVariants: string[];
  trendVerdict: string;
}

// ─── Sales & Performance ───────────────────────────────────────────────────

export interface SalesEntry {
  date: string;
  productId: string;
  productName: string;
  quantity: number;
  revenue: number;
}

export interface DailySales {
  date: string;
  revenue: number;
  orders: number;
}

export interface ProductPerformance {
  product: Product;
  rank: number;
  vsLastWeek: number; // % change
  aiSuggestion?: string;
}

// ─── Combo Insights ────────────────────────────────────────────────────────

export interface ComboSuggestion {
  id: string;
  productA: string;
  productB: string;
  frequency: number; // times bought together
  confidence: number; // 0-100
  suggestedBundlePrice: number;
  normalPrice: number;
  saving: number;
  upsellScript?: string;
}

// ─── Weekly Priority ───────────────────────────────────────────────────────

export type PriorityType = 'reorder' | 'launch' | 'reprice' | 'combo' | 'waste' | 'trend';

export interface PriorityAction {
  id: string;
  type: PriorityType;
  title: string;
  description: string;
  score: number; // 0-100
  budgetImpact: 'low' | 'medium' | 'high';
  demandSignal: 'low' | 'medium' | 'high';
  urgency: 'low' | 'medium' | 'high';
  aiNarrative?: string;
}

// ─── Branch / Settings ─────────────────────────────────────────────────────

export interface Branch {
  id: string;
  name: string;
  location: string;
  type: 'cafe' | 'dessert' | 'milktea' | 'restaurant';
  monthlyRevenue: number;
  isActive: boolean;
}

export interface ShopSettings {
  shopName: string;
  ownerName: string;
  currency: string;
  branches: Branch[];
}

// ─── AI API Payloads ───────────────────────────────────────────────────────

export interface AIAnalysisRequest {
  context: string;
  data: Record<string, unknown>;
}
