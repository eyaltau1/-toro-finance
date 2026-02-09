# Toro Finance - הוראות העלאה

## מה צריך לפני שמתחילים

1. **חשבון GitHub** - אם אין, צור ב-[github.com](https://github.com)
2. **חשבון Vercel** - אם אין, צור ב-[vercel.com](https://vercel.com)
3. **Claude API Key** - מ-[console.anthropic.com](https://console.anthropic.com)

---

## שלב 1: העלה ל-GitHub

1. לך ל-[github.com/new](https://github.com/new)
2. **Repository name:** `toro-finance`
3. לחץ **Create repository**
4. בדף שנפתח, לחץ **"uploading an existing file"**
5. גרור את **כל הקבצים והתיקיות** מתוך תיקייה זו:
   - 📁 `api/`
   - 📁 `public/`
   - 📄 `vercel.json`
   - 📄 `README.md`
6. לחץ **Commit changes**

---

## שלב 2: חבר ל-Vercel

1. לך ל-[vercel.com/new](https://vercel.com/new)
2. לחץ **Continue with GitHub**
3. מצא את **toro-finance** ולחץ **Import**

---

## שלב 3: הוסף API Key (חשוב!)

לפני שלוחצים Deploy:

1. חפש **Environment Variables**
2. הוסף:
   - **Name:** `CLAUDE_API_KEY`
   - **Value:** המפתח שלך (מתחיל ב-`sk-ant-`)
3. לחץ **Add**

---

## שלב 4: Deploy

לחץ **Deploy** וחכה דקה.

**מזל טוב!** יש לך אתר עובד עם AI.

---

## איך לקבל Claude API Key

1. לך ל-[console.anthropic.com](https://console.anthropic.com)
2. צור חשבון או התחבר
3. לחץ **API Keys** בתפריט
4. לחץ **Create Key**
5. העתק את המפתח (מוצג רק פעם אחת!)

**עלות:** ~$0.01 לכל קריאה

---

## מבנה הפרויקט

```
toro-finance/
├── api/
│   └── analyze-mortgage.js  ← ה-AI Agent (מאובטח)
├── public/
│   └── index.html           ← האתר שלך
├── vercel.json              ← הגדרות Vercel
└── README.md                ← הקובץ הזה
```

---

## מה ה-AI עושה

1. משתמש מעלה PDF או תמונה של הצעת משכנתא
2. Claude AI קורא את המסמך
3. מזהה: סכומים, ריביות, מסלולים, תקופות
4. מחזיר תוצאה מובנית לאתר
5. האתר מציג ניתוח ו-Verdict

**הכל מאובטח** - ה-API Key בשרת, לא בדפדפן.

---

## בעיות נפוצות

**"שגיאת הגדרות שרת"**
→ חסר API Key. לך ל-Vercel → Settings → Environment Variables

**"שגיאה בשרת"**
→ בדוק ב-Vercel → Deployments → Logs

**לא מזהה מסמכים**
→ ודא שהקובץ ברור וקריא. נסה תמונה איכותית יותר.
