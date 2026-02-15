import { GoogleGenAI, Type } from "@google/genai";
import { Transaction, AIReport, UserProfile } from '../types';

// NOTE: In a real mobile app, this would be behind a backend proxy to protect the API key.
// For this frontend prototype, we access the key from process.env as per instructions.
const API_KEY = process.env.API_KEY;

// Initialize conditionally to prevent immediate crashes if key is missing
const ai = API_KEY ? new GoogleGenAI({ apiKey: API_KEY }) : null;

/**
 * Robust JSON cleaner to handle potential markdown code blocks from LLM
 */
const cleanJson = (text: string): string => {
  let clean = text.trim();
  // Remove markdown code blocks if present (e.g., ```json ... ```)
  if (clean.startsWith('```')) {
    clean = clean.replace(/^```(json)?/, '').replace(/```$/, '');
  }
  return clean.trim();
};

/**
 * Dynamic Fallback Generator for Reports
 * Calculates real insights locally if the AI service is unreachable.
 */
const getFallbackReport = (transactions: Transaction[]): AIReport => {
  const expenses = transactions.filter(t => t.type === 'EXPENSE');
  const total = expenses.reduce((sum, t) => sum + t.amount, 0);
  
  // Calculate top category manually
  const categories: Record<string, number> = {};
  expenses.forEach(t => {
      categories[t.category] = (categories[t.category] || 0) + t.amount;
  });
  
  const topCat = Object.keys(categories).sort((a,b) => categories[b] - categories[a])[0] || 'General';
  // Suggest saving 10% rounded to nearest 50, min 50
  const suggestion = total > 0 ? Math.max(50, Math.round((total * 0.1) / 50) * 50) : 0;

  return {
    weeklySpend: total,
    savingsSuggestion: suggestion,
    insight: total > 0 
        ? `(Offline Mode) You've spent Ksh ${total.toLocaleString()}. Watch out for ${topCat} expenses!`
        : `No expenses detected this week. Great start!`,
    mood: total > 3000 ? 'concerned' : 'happy',
    topCategory: topCat
  };
};

/**
 * Smart Offline Chat Logic
 * Provides helpful responses based on keywords when AI is offline.
 */
const getOfflineChatResponse = (msg: string): string => {
    const m = msg.toLowerCase();
    
    // Greetings
    if (m.match(/^(hi|hello|habari|hey)/)) 
        return "Habari! I'm operating in lightweight mode. How can I help you save today?";
    
    // Savings
    if (m.includes('save') || m.includes('saving') || m.includes('invest')) 
        return "To save more: \n1. Cook at home instead of buying lunch.\n2. Use public WiFi when possible.\n3. Save your loose change in M-Shwari Lock Account.";
    
    // Debt
    if (m.includes('debt') || m.includes('loan') || m.includes('fuliza')) 
        return "Debt can be tricky. Try the 'Snowball Method': Pay off your smallest debt first to get a win, then attack the bigger ones. Avoid borrowing for consumption.";
    
    // Food
    if (m.includes('food') || m.includes('eat') || m.includes('lunch')) 
        return "Food is often the biggest leak! Try carrying a packed lunch for just 2 days this week. You could save Ksh 500+.";
        
    // Default
    return "I'm currently in Offline Mode to save your data bundles. I can track your spending, but for specific advice, please connect to the internet.";
};

export const generateWeeklyReport = async (transactions: Transaction[]): Promise<AIReport> => {
  if (transactions.length === 0) {
      return getFallbackReport([]);
  }

  if (!ai || !API_KEY) {
      console.warn("AI Service: Missing API Key. Using local calculation.");
      return getFallbackReport(transactions);
  }

  // Prepare data for the prompt
  const recentTx = transactions
    .filter(t => t.type === 'EXPENSE')
    .slice(0, 15) // Limit to last 15 expenses to save context/tokens
    .map(t => `${t.date.split('T')[0]}: ${t.currency}${t.amount} at ${t.recipient} (${t.category})`)
    .join('\n');

  if (!recentTx) return getFallbackReport(transactions);

  const systemInstruction = `
    You are 'PesaWise', a friendly, brutally simple financial coach for a young African user.
    Your tone is encouraging, brotherly/sisterly, and very direct.
    Avoid banking jargon. Use emojis.
    Analyze the provided transaction list and return a JSON object.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Here are my recent transactions:\n${recentTx}\n\nReturn JSON with: weeklySpend (number), savingsSuggestion (number), insight (string), mood ('happy'|'concerned'|'neutral'), topCategory (string).`,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            weeklySpend: { type: Type.NUMBER },
            savingsSuggestion: { type: Type.NUMBER },
            insight: { type: Type.STRING },
            mood: { type: Type.STRING, enum: ['happy', 'concerned', 'neutral'] },
            topCategory: { type: Type.STRING }
          }
        }
      }
    });

    if (response.text) {
      const cleanedText = cleanJson(response.text);
      const data = JSON.parse(cleanedText);
      return data as AIReport;
    }
    throw new Error("Empty response from AI");

  } catch (error) {
    console.error("Gemini API Error (generateWeeklyReport):", error);
    return getFallbackReport(transactions);
  }
};

export const chatWithCoach = async (
  history: {role: 'user' | 'model', text: string}[], 
  newMessage: string,
  userContext?: string
): Promise<string> => {
    // 1. Check for basic connectivity/key
    if (!ai || !API_KEY) {
        return getOfflineChatResponse(newMessage);
    }

    try {
        const systemInstruction = `
            You are PesaWise, a fintech coach for African youth (Kenya context). 
            Keep advice short (under 40 words), practical, and use local slang (Sheng) appropriately if you know it.
            Focus on micro-savings, cutting data/airtime costs, and avoiding bad debt.
            ${userContext ? `User Context: ${userContext}` : ''}
        `;

        const chat = ai.chats.create({
            model: 'gemini-3-flash-preview',
            config: {
                systemInstruction: systemInstruction
            },
            history: history.map(h => ({
                role: h.role,
                parts: [{ text: h.text }]
            }))
        });

        const result = await chat.sendMessage({ message: newMessage });
        
        if (!result.text) throw new Error("Empty response");
        
        return result.text;
    } catch (e) {
        console.error("Gemini API Error (chatWithCoach):", e);
        // Fallback to smart offline response if API call fails
        return getOfflineChatResponse(newMessage);
    }
}

export const generateSavingsPlan = async (userProfile: UserProfile, transactions: Transaction[]): Promise<string> => {
  const offlinePlan = "Offline Plan:\n1. 📉 Cut Data Usage: Use Wi-Fi for updates.\n2. 🍱 Carry Lunch: Save Ksh 200/day.\n3. 💰 Lock Savings: Put Ksh 50 in M-Shwari daily.";

  if (!ai || !API_KEY) {
      return offlinePlan;
  }

  try {
    const expenses = transactions.filter(t => t.type === 'EXPENSE').slice(0, 10);
    const recentTx = expenses.length > 0 
      ? expenses.map(t => `${t.currency}${t.amount} (${t.category})`).join(', ')
      : "No recent expenses";

    const prompt = `
      User: ${userProfile.name}
      Goal: Save ${userProfile.savingsGoal} (Current: ${userProfile.currentSavings})
      Recent Expenses: ${recentTx}
      
      Give me a 3-step micro-savings plan to reach my goal faster. Keep it brutally simple. Bullet points.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || offlinePlan;
  } catch (e) {
    console.error("Gemini API Error (generateSavingsPlan):", e);
    return offlinePlan;
  }
};