// api/analyze-mortgage.js
// Vercel Serverless Function - ה-API Key מוגן בשרת

const EXTRACTION_PROMPT = `אתה סוכן שמומחה בקריאת מסמכי הצעות משכנתא מבנקים בישראל.

המשימה שלך: לשלוף נתונים מדויקים מטבלת "סל מוצע" בלבד.

כללים קריטיים:
1. ריבית מתואמת בלבד - תמיד קח את הריבית המתואמת (לא נומינלית, לא בסיס)
2. זהה את כל המסלולים - יכולים להיות 2-4 מסלולים
3. תקופה בחודשים
4. אם חסר מידע - החזר null, אל תמציא

מיפוי סוגי מסלולים:
- פריים / פריים דיור = "prime"
- קבועה לא צמודה = "fixed_unlinked"  
- קבועה צמודה / צמודה = "fixed_linked"
- משתנה לא צמודה = "variable_unlinked"
- משתנה צמודה למדד = "variable_linked"

החזר JSON בפורמט הזה בלבד:
{
  "totalAmount": number,
  "tracks": [
    {
      "type": "prime" | "fixed_unlinked" | "fixed_linked" | "variable_unlinked" | "variable_linked",
      "amount": number,
      "periodMonths": number,
      "effectiveRate": number,
      "monthlyPayment": number
    }
  ],
  "totalMonthlyPayment": number,
  "overallRate": number | null,
  "extractionConfidence": "high" | "medium" | "low"
}

החזר JSON בלבד, ללא טקסט נוסף, ללא markdown, ללא בלוקים של קוד.`;


export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Check API key exists
  if (!process.env.CLAUDE_API_KEY) {
    console.error('CLAUDE_API_KEY not configured');
    return res.status(500).json({ error: 'שגיאת הגדרות שרת - חסר API Key' });
  }

  try {
    const { fileBase64, fileType, mediaType } = req.body;
    
    if (!fileBase64 || !fileType) {
      return res.status(400).json({ error: 'חסר קובץ' });
    }
    
    const result = await extractMortgage(fileBase64, fileType, mediaType);
    return res.status(200).json(result);
    
  } catch (error) {
    console.error('Extraction error:', error);
    return res.status(500).json({ 
      error: 'שגיאה בעיבוד המסמך',
      message: error.message
    });
  }
}


async function extractMortgage(fileBase64, fileType, mediaType) {
  const contentBlock = fileType === 'pdf'
    ? {
        type: 'document',
        source: {
          type: 'base64',
          media_type: mediaType || 'application/pdf',
          data: fileBase64
        }
      }
    : {
        type: 'image',
        source: {
          type: 'base64',
          media_type: mediaType || 'image/jpeg',
          data: fileBase64
        }
      };

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.CLAUDE_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      messages: [
        {
          role: 'user',
          content: [
            contentBlock,
            { type: 'text', text: EXTRACTION_PROMPT }
          ]
        }
      ]
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Claude API error');
  }

  const data = await response.json();
  const jsonText = data.content[0].text;
  
  const cleanJson = jsonText
    .replace(/```json\n?/g, '')
    .replace(/```\n?/g, '')
    .trim();
  
  const extracted = JSON.parse(cleanJson);
  return validateAndEnrich(extracted);
}


function validateAndEnrich(data) {
  const result = { ...data, warnings: [] };
  
  result.tracks = result.tracks.map(track => ({
    ...track,
    percentOfMix: Math.round((track.amount / result.totalAmount) * 100)
  }));
  
  const sumAmounts = result.tracks.reduce((sum, t) => sum + t.amount, 0);
  if (Math.abs(sumAmounts - result.totalAmount) > 1000) {
    result.extractionConfidence = 'low';
    result.warnings.push('סכום המסלולים לא תואם לסה"כ');
  }
  
  const rateRanges = {
    prime: { min: 3.5, max: 8 },
    fixed_unlinked: { min: 3.5, max: 8 },
    fixed_linked: { min: 2.5, max: 6 },
    variable_unlinked: { min: 3, max: 7 },
    variable_linked: { min: 2, max: 6 }
  };
  
  result.tracks.forEach(track => {
    const range = rateRanges[track.type];
    if (range && (track.effectiveRate < range.min || track.effectiveRate > range.max)) {
      result.warnings.push(`ריבית חריגה במסלול ${track.type}: ${track.effectiveRate}%`);
    }
  });
  
  return result;
}
