// Expo SDK 56 automatically exposes variables prefixed with EXPO_PUBLIC_ at runtime
const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || "";

export const GeminiService = {
  async parseReceipt(base64Data: string, mimeType: string) {
    if (!GEMINI_API_KEY || GEMINI_API_KEY.trim() === '' || GEMINI_API_KEY === "YOUR_GEMINI_API_KEY_HERE") {
      throw new Error("Missing API Key. Please declare EXPO_PUBLIC_GEMINI_API_KEY in your local .env file.");
    }

    const prompt = `Analyze this bank deposit receipt image. The receipt might be from an Indian financial institution (such as SBI, HDFC, ICICI, Post Office) and could contain regional scripts (e.g. Devanagari, Tamil, Telugu characters), non-standard terms (like "FD", "Fixed Deposit", "Cumulative Interest"), and custom date formats (e.g. DD/MM/YYYY or DD-MM-YYYY).
    
Extract details and return ONLY a raw JSON object. Do not write markdown block fences (like \`\`\`json). If a field is missing, return null. 

Strict parsing instructions:
1. Normalize any Indian date format (DD/MM/YYYY) into ISO standard "YYYY-MM-DD".
2. Convert any regional currency notations (such as "Rs.", "₹", "Lakhs", "L") into plain standard floats (e.g., 1 Lakh is 100000.00).

Schema:
{
  "amount": number (principal deposit amount, e.g., 50000.00),
  "interestRate": number (percentage decimal, e.g., 6.85 for 6.85%),
  "receiptDate": "YYYY-MM-DD",
  "expiryDate": "YYYY-MM-DD" (maturity date),
  "maturityAmount": number (the final matured value including principal + interest. If missing, return null)
}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { inline_data: { mime_type: mimeType, data: base64Data } },
                { text: prompt }
              ]
            }
          ]
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API Response Code: ${response.status}`);
    }

    const json = await response.json();
    const responseText = json.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!responseText) {
      throw new Error("No payload found within Gemini parsing container.");
    }

    let cleanedText = responseText.trim();
    if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/^```(json)?/, '').replace(/```$/, '').trim();
    }

    return JSON.parse(cleanedText);
  },
};