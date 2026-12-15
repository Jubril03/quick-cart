import { GoogleGenAI, Type } from '@google/genai';
import { CATALOG } from '../src/catalogData.ts';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const { budget, goal, mode = 'fresh', currentCart = {} } = req.body || {};
  const numericBudget = Number(budget);

  if (!Number.isFinite(numericBudget) || numericBudget < 500) {
    return res.status(400).json({
      success: false,
      error: 'Please enter a valid budget of at least ₦500.',
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      success: false,
      error: 'Budget AI is currently unavailable because GEMINI_API_KEY is not configured.',
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const inStockCatalog = CATALOG.filter((item) => (item.stockCount ?? 0) > 0);
    const catalogSummary = inStockCatalog
      .map(
        (c) =>
          `- ID: "${c.id}" | Name: "${c.name}" | Price: ₦${c.price} | Unit: "${c.unit}" | Category: "${c.category}" | Stock: ${c.stockCount} | Trend: ${c.priceTrend?.direction ?? 'stable'}`
      )
      .join('\n');

    const cartEntries = Object.entries(currentCart as Record<string, number>)
      .filter(([, qty]) => Number(qty) > 0)
      .map(([id, qty]) => {
        const found = CATALOG.find((c) => c.id === id);
        return found ? `- ${qty}x ${found.name} (ID: "${found.id}", ₦${found.price} each = ₦${found.price * qty})` : null;
      })
      .filter(Boolean)
      .join('\n');

    const prompt = `
You are a budget-friendly Nigerian market shopping assistant for QuickCart (Ibadan open-market prices).
Help the customer stretch their ₦${numericBudget.toLocaleString()} budget smartly using ONLY in-stock items from the catalog below.

IN-STOCK CATALOG:
${catalogSummary}

MODE: ${mode === 'optimize' ? 'Optimize the customer’s current cart to fit within their budget (keep essentials, swap expensive items for cheaper alternatives, or reduce quantities).' : 'Build a smart, practical shopping list from scratch within the budget.'}
${mode === 'optimize' && cartEntries ? `CURRENT CART:\n${cartEntries}\n` : ''}
CUSTOMER NOTE / GOAL: "${goal ? String(goal).slice(0, 300) : 'Best value everyday foodstuffs and meals'}"

STRICT RULES:
1. Total cost of recommended items MUST be <= ₦${numericBudget}.
2. ONLY use exact catalog IDs from the IN-STOCK CATALOG above.
3. Never exceed the listed Stock count for any item.
4. Prefer items with price trend "down" or "stable" when choosing between similar options.
5. Keep quantities as positive integers.
6. Provide a concise, practical summary (1-2 sentences) and 2-3 short money-saving tips suited to Ibadan open-market shopping (e.g. buying Congo/Derica wisely, pairing staples).
`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  catalogId: { type: Type.STRING },
                  quantity: { type: Type.INTEGER },
                  reason: { type: Type.STRING },
                },
                required: ['catalogId', 'quantity', 'reason'],
              },
            },
            tips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['summary', 'items', 'tips'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());

    // Verify prices, stock limits, and budget cap strictly on the server
    const verifiedItems: Array<{
      catalogId: string;
      name: string;
      unit: string;
      quantity: number;
      unitPrice: number;
      lineTotal: number;
      reason: string;
    }> = [];
    let runningTotal = 0;

    for (const entry of parsed.items || []) {
      const cat = inStockCatalog.find((c) => c.id === entry.catalogId);
      if (!cat) continue;
      if (verifiedItems.some((v) => v.catalogId === cat.id)) continue;

      const maxStock = cat.stockCount ?? 0;
      let qty = Math.min(Math.max(1, Math.floor(Number(entry.quantity) || 1)), maxStock);

      // Trim quantity if it would push total over the user's budget
      while (qty > 0 && runningTotal + cat.price * qty > numericBudget) {
        qty -= 1;
      }
      if (qty <= 0) continue;

      const lineTotal = cat.price * qty;
      runningTotal += lineTotal;
      verifiedItems.push({
        catalogId: cat.id,
        name: cat.name,
        unit: cat.unit,
        quantity: qty,
        unitPrice: cat.price,
        lineTotal,
        reason: String(entry.reason || '').slice(0, 120),
      });
    }

    return res.status(200).json({
      success: true,
      budget: numericBudget,
      totalCost: runningTotal,
      remaining: Math.max(0, numericBudget - runningTotal),
      summary: String(parsed.summary || 'Here is a balanced list that fits within your budget.'),
      items: verifiedItems,
      tips: Array.isArray(parsed.tips) ? parsed.tips.slice(0, 3).map((t: any) => String(t)) : [],
    });
  } catch (error: any) {
    console.error('Error in /api/budget:', error);
    return res.status(500).json({
      success: false,
      error: error?.message || 'Unable to generate a budget plan right now. Please try again.',
    });
  }
}
