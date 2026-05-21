import type { Ingredient, Product, Supplier, ComboSuggestion, DailySales, Branch } from './types';

export const demoBranch: Branch = {
  id: 'b1',
  name: 'Moomi Café – Main Branch',
  location: 'BGC, Taguig',
  type: 'cafe',
  monthlyRevenue: 284000,
  isActive: true,
};

export const demoIngredients: Ingredient[] = [
  {
    id: 'ing1', name: 'Strawberry Puree', category: 'Fruit Purees',
    currentStock: 4, unit: 'kg', minStock: 5, maxStock: 20,
    costPerUnit: 480, supplier: 'FreshSource PH', leadTimeDays: 3,
    shelfLifeDays: 14, dailyUsage: 0.8, status: 'low',
    seasonalRisk: 'Price increase expected April–May (off-season)',
  },
  {
    id: 'ing2', name: 'Whole Milk', category: 'Dairy',
    currentStock: 40, unit: 'liters', minStock: 15, maxStock: 80,
    costPerUnit: 75, supplier: 'Magnolia Direct', leadTimeDays: 1,
    shelfLifeDays: 7, dailyUsage: 6, status: 'ok',
  },
  {
    id: 'ing3', name: 'Espresso Beans', category: 'Coffee',
    currentStock: 2.5, unit: 'kg', minStock: 3, maxStock: 15,
    costPerUnit: 850, supplier: 'BrewCraft Supplies', leadTimeDays: 4,
    shelfLifeDays: 90, dailyUsage: 0.5, status: 'low',
  },
  {
    id: 'ing4', name: 'Brown Sugar Syrup', category: 'Sweeteners',
    currentStock: 12, unit: 'liters', minStock: 4, maxStock: 25,
    costPerUnit: 120, supplier: 'SweetStock PH', leadTimeDays: 2,
    shelfLifeDays: 60, dailyUsage: 0.9, status: 'ok',
  },
  {
    id: 'ing5', name: 'Cream Cheese', category: 'Dairy',
    currentStock: 1.2, unit: 'kg', minStock: 2, maxStock: 8,
    costPerUnit: 650, supplier: 'FreshSource PH', leadTimeDays: 3,
    shelfLifeDays: 21, dailyUsage: 0.3, status: 'critical',
  },
  {
    id: 'ing6', name: 'Matcha Powder', category: 'Tea & Powders',
    currentStock: 3, unit: 'kg', minStock: 2, maxStock: 10,
    costPerUnit: 1200, supplier: 'TeaRoute Asia', leadTimeDays: 7,
    shelfLifeDays: 365, dailyUsage: 0.15, status: 'ok',
  },
  {
    id: 'ing7', name: 'Tapioca Pearls', category: 'Toppings',
    currentStock: 8, unit: 'kg', minStock: 5, maxStock: 20,
    costPerUnit: 95, supplier: 'SweetStock PH', leadTimeDays: 2,
    shelfLifeDays: 180, dailyUsage: 1.2, status: 'ok',
  },
  {
    id: 'ing8', name: 'Heavy Cream', category: 'Dairy',
    currentStock: 3, unit: 'liters', minStock: 4, maxStock: 15,
    costPerUnit: 220, supplier: 'Magnolia Direct', leadTimeDays: 1,
    shelfLifeDays: 10, dailyUsage: 0.5, status: 'low',
  },
];

export const demoProducts: Product[] = [
  {
    id: 'p1', name: 'Brown Sugar Milk Tea', category: 'Milk Tea',
    sellingPrice: 145, costPerServing: 38, margin: 73.8,
    weeklySales: 312, weeklyRevenue: 45240, trend: 'up', trendScore: 84,
    recipe: [{ ingredientId: 'ing2', quantity: 0.18, unit: 'liters' }, { ingredientId: 'ing4', quantity: 0.03, unit: 'liters' }, { ingredientId: 'ing7', quantity: 0.04, unit: 'kg' }],
    status: 'active', suggestion: 'push',
  },
  {
    id: 'p2', name: 'Strawberry Latte', category: 'Coffee',
    sellingPrice: 165, costPerServing: 55, margin: 66.7,
    weeklySales: 198, weeklyRevenue: 32670, trend: 'up', trendScore: 76,
    recipe: [{ ingredientId: 'ing1', quantity: 0.05, unit: 'kg' }, { ingredientId: 'ing2', quantity: 0.15, unit: 'liters' }, { ingredientId: 'ing3', quantity: 0.018, unit: 'kg' }],
    status: 'active', suggestion: 'push',
  },
  {
    id: 'p3', name: 'Matcha Cream Latte', category: 'Coffee',
    sellingPrice: 175, costPerServing: 62, margin: 64.6,
    weeklySales: 145, weeklyRevenue: 25375, trend: 'stable', trendScore: 58,
    recipe: [{ ingredientId: 'ing6', quantity: 0.008, unit: 'kg' }, { ingredientId: 'ing2', quantity: 0.2, unit: 'liters' }, { ingredientId: 'ing8', quantity: 0.03, unit: 'liters' }],
    status: 'active', suggestion: 'bundle',
  },
  {
    id: 'p4', name: 'Classic Americano', category: 'Coffee',
    sellingPrice: 110, costPerServing: 22, margin: 80,
    weeklySales: 425, weeklyRevenue: 46750, trend: 'stable', trendScore: 45,
    recipe: [{ ingredientId: 'ing3', quantity: 0.02, unit: 'kg' }],
    status: 'active', suggestion: 'bundle',
  },
  {
    id: 'p5', name: 'Strawberry Cheesecake Frappe', category: 'Frappe',
    sellingPrice: 195, costPerServing: 88, margin: 54.9,
    weeklySales: 87, weeklyRevenue: 16965, trend: 'up', trendScore: 91,
    recipe: [{ ingredientId: 'ing1', quantity: 0.08, unit: 'kg' }, { ingredientId: 'ing5', quantity: 0.04, unit: 'kg' }, { ingredientId: 'ing8', quantity: 0.05, unit: 'liters' }],
    status: 'testing', suggestion: 'push',
  },
  {
    id: 'p6', name: 'Plain Croissant', category: 'Pastry',
    sellingPrice: 85, costPerServing: 42, margin: 50.6,
    weeklySales: 210, weeklyRevenue: 17850, trend: 'stable', trendScore: 38,
    recipe: [],
    status: 'active', suggestion: 'bundle',
  },
  {
    id: 'p7', name: 'Taro Milk Tea', category: 'Milk Tea',
    sellingPrice: 135, costPerServing: 35, margin: 74.1,
    weeklySales: 92, weeklyRevenue: 12420, trend: 'down', trendScore: 28,
    recipe: [{ ingredientId: 'ing2', quantity: 0.18, unit: 'liters' }, { ingredientId: 'ing7', quantity: 0.04, unit: 'kg' }],
    status: 'active', suggestion: 'reprice',
  },
  {
    id: 'p8', name: 'Ube Latte', category: 'Coffee',
    sellingPrice: 155, costPerServing: 58, margin: 62.6,
    weeklySales: 34, weeklyRevenue: 5270, trend: 'down', trendScore: 18,
    recipe: [{ ingredientId: 'ing2', quantity: 0.2, unit: 'liters' }, { ingredientId: 'ing3', quantity: 0.018, unit: 'kg' }],
    status: 'active', suggestion: 'stop',
  },
];

export const demoSuppliers: Supplier[] = [
  { id: 's1', name: 'FreshSource PH', category: 'Fruits & Dairy', reliability: 88, avgLeadDays: 3, priceChange30d: 12, lastDeliveryOnTime: false, contact: '0917-123-4567' },
  { id: 's2', name: 'Magnolia Direct', category: 'Dairy', reliability: 97, avgLeadDays: 1, priceChange30d: 2, lastDeliveryOnTime: true, contact: '0918-234-5678' },
  { id: 's3', name: 'BrewCraft Supplies', category: 'Coffee', reliability: 92, avgLeadDays: 4, priceChange30d: 5, lastDeliveryOnTime: true, contact: '0919-345-6789' },
  { id: 's4', name: 'SweetStock PH', category: 'Sweeteners & Toppings', reliability: 95, avgLeadDays: 2, priceChange30d: 0, lastDeliveryOnTime: true, contact: '0920-456-7890' },
  { id: 's5', name: 'TeaRoute Asia', category: 'Teas & Powders', reliability: 80, avgLeadDays: 7, priceChange30d: 8, lastDeliveryOnTime: false, contact: '0921-567-8901' },
];

export const demoCombos: ComboSuggestion[] = [
  { id: 'c1', productA: 'Classic Americano', productB: 'Plain Croissant', frequency: 142, confidence: 78, suggestedBundlePrice: 175, normalPrice: 195, saving: 20, upsellScript: '"Pair your Americano with a fresh croissant for just ₱175 — save ₱20!"' },
  { id: 'c2', productA: 'Brown Sugar Milk Tea', productB: 'Strawberry Cheesecake Frappe', frequency: 98, confidence: 65, suggestedBundlePrice: 320, normalPrice: 340, saving: 20, upsellScript: '"Upgrade to our Strawberry add-on for just ₱175 more!"' },
  { id: 'c3', productA: 'Matcha Cream Latte', productB: 'Plain Croissant', frequency: 87, confidence: 61, suggestedBundlePrice: 245, normalPrice: 260, saving: 15, upsellScript: '"Your matcha pairs beautifully with a warm croissant — only ₱245 together!"' },
  { id: 'c4', productA: 'Strawberry Latte', productB: 'Strawberry Cheesecake Frappe', frequency: 72, confidence: 58, suggestedBundlePrice: 340, normalPrice: 360, saving: 20, upsellScript: '"Double the strawberry — Latte + Cheesecake Frappe bundle for ₱340!"' },
];

export const demoDailySales: DailySales[] = [
  { date: 'Mon', revenue: 18400, orders: 127 },
  { date: 'Tue', revenue: 16200, orders: 112 },
  { date: 'Wed', revenue: 19800, orders: 138 },
  { date: 'Thu', revenue: 21500, orders: 149 },
  { date: 'Fri', revenue: 28700, orders: 198 },
  { date: 'Sat', revenue: 34200, orders: 236 },
  { date: 'Sun', revenue: 29600, orders: 204 },
];
