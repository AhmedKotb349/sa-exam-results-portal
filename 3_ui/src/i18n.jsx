// i18n.jsx: all screen text in English and Arabic, and the language switch.
// Changing the language also sets lang and dir on the page, so Arabic reads right to left.
import { createContext, useContext, useEffect, useState } from 'react';

export const STRINGS = {
  en: {
    title: 'Exam Results', otherLanguage: 'العربية', staffLink: 'Staff console', studentLink: 'Student page',
    seatLabel: 'Seat number', nidLabel: 'National ID (14 digits)', nidTitle: '14 digits', show: 'Show my result', loading: 'Looking up...',
    resultLine: '{name}: total {total}',
    themeLabel: 'Theme', theme_glass: 'Glass', theme_ink: 'Ink', theme_graphite: 'Graphite', theme_nile: 'Nile', theme_marker: 'Marker',
    tagline: 'Exam results, verified', slipSeat: 'Seat', outOf: 'out of 400',
    err404: 'No result for this seat number and ID. Check both and try again.',
    err429: 'Too many wrong tries. Please wait 15 minutes and try again.',
    err503: 'The service is busy. Please try again in a moment.',
    err0: 'Cannot reach the server. Is the API running on port 3000?', errOther: 'Something went wrong.',
    staffTitle: 'Staff console', adminKey: 'Admin key', tab_admin: 'Admin', tab_break: 'Break it',
    statusTitle: 'Live status', apiUp: 'API: up', apiDown: 'API: not reachable', dbLabel: 'Database', up: 'up', down: 'down',
    resultsLabel: 'Results in memory', memoryLabel: 'Memory used by the API', mbUnit: 'MB', notAvailable: 'Not available in this version.', rowsUnit: 'rows', lastImport: 'Last import', noImport: 'none yet', refreshed: 'Refreshed every 3 seconds',
    adminTitle: 'Import and recovery', examId: 'Exam id', importGood: 'Import good sample', importBad: 'Import bad sample',
    uploadCsv: 'Import a CSV file', rollback: 'Roll back last import', dbOff: 'Turn database off', dbOn: 'Turn database on',
    resetLimits: 'Clear rate-limit blocks', needKey: 'Enter the admin key first.', unauthorized: 'Wrong admin key.',
    importOk: 'Import accepted: {rows} rows are live.', importRejected: 'Import rejected ({n} problems). Live results are untouched.',
    problemsList: 'First problems:', rolledBack: 'Rolled back to the previous results.', nothingToRoll: 'Nothing to roll back.',
    dbIsNow: 'Database is now {state}.', limitsCleared: 'Rate-limit blocks cleared.',
    breakTitle: 'Break it', run200: 'Send 200 lookups at once', guess6: 'Try 6 wrong guesses', badImportNow: 'Send the bad import', running: 'Running...',
    breakNote: 'Browser run: the browser limits parallel connections, so this is a quick check only. For the official 200 at once use measure.mjs; for before and after use the Postman Collection Runner.',
    loadResult: 'Average {avg} ms, 95% under {p95} ms, failed {failed} of {n}', guessResult: 'Answers in order: {codes}',
    guessHint: '404 five times, then 429, means the rate limit works.', proposedTarget: 'Proposed target: 95% under 300 ms, 0 failed (replace after TA interview).',
  },
  ar: {
    title: 'نتائج الامتحانات', otherLanguage: 'English', staffLink: 'لوحة الموظفين', studentLink: 'صفحة الطالب',
    seatLabel: 'رقم الجلوس', nidLabel: 'الرقم القومي (14 رقمًا)', nidTitle: '14 رقمًا', show: 'اعرض نتيجتي', loading: 'جارٍ البحث...',
    resultLine: '{name}: المجموع {total}',
    themeLabel: 'المظهر', theme_glass: 'زجاجي', theme_ink: 'حبر', theme_graphite: 'جرافيت', theme_nile: 'نيل', theme_marker: 'قلم تحديد',
    tagline: 'نتائج الامتحانات، موثّقة', slipSeat: 'رقم الجلوس', outOf: 'من 400',
    err404: 'لا توجد نتيجة لرقم الجلوس والرقم القومي هذين. تحقق منهما وحاول مرة أخرى.',
    err429: 'محاولات خاطئة كثيرة. يرجى الانتظار 15 دقيقة ثم المحاولة مرة أخرى.',
    err503: 'الخدمة مشغولة. حاول مرة أخرى بعد قليل.',
    err0: 'تعذر الاتصال بالخادم. هل يعمل الـ API على المنفذ 3000؟', errOther: 'حدث خطأ ما.',
    staffTitle: 'لوحة الموظفين', adminKey: 'مفتاح المشرف', tab_admin: 'الإدارة', tab_break: 'اختبار الأعطال',
    statusTitle: 'الحالة المباشرة', apiUp: 'الـ API: يعمل', apiDown: 'الـ API: غير متاح', dbLabel: 'قاعدة البيانات', up: 'تعمل', down: 'متوقفة',
    resultsLabel: 'النتائج في الذاكرة', memoryLabel: 'الذاكرة المستخدمة من الـ API', mbUnit: 'ميغابايت', notAvailable: 'غير متاح في هذه النسخة.', rowsUnit: 'صف', lastImport: 'آخر استيراد', noImport: 'لا يوجد بعد', refreshed: 'يتم التحديث كل 3 ثوانٍ',
    adminTitle: 'الاستيراد والاستعادة', examId: 'معرّف الامتحان', importGood: 'استيراد ملف سليم', importBad: 'استيراد ملف خاطئ',
    uploadCsv: 'استيراد ملف CSV', rollback: 'التراجع عن آخر استيراد', dbOff: 'إيقاف قاعدة البيانات', dbOn: 'تشغيل قاعدة البيانات',
    resetLimits: 'مسح حظر المحاولات', needKey: 'أدخل مفتاح المشرف أولًا.', unauthorized: 'مفتاح المشرف غير صحيح.',
    importOk: 'تم قبول الاستيراد: {rows} صف أصبحت متاحة.', importRejected: 'تم رفض الاستيراد ({n} مشكلة). النتائج الحالية لم تتغير.',
    problemsList: 'أول المشاكل:', rolledBack: 'تم الرجوع إلى النتائج السابقة.', nothingToRoll: 'لا يوجد ما يُرجع إليه.',
    dbIsNow: 'قاعدة البيانات الآن: {state}.', limitsCleared: 'تم مسح الحظر.',
    breakTitle: 'اختبار الأعطال', run200: 'إرسال 200 طلب دفعة واحدة', guess6: 'تجربة 6 تخمينات خاطئة', badImportNow: 'إرسال الاستيراد الخاطئ', running: 'جارٍ التنفيذ...',
    breakNote: 'تشغيل من المتصفح: المتصفح يحدّ من الاتصالات المتوازية، لذا هذا فحص سريع فقط. للقياس الرسمي لـ 200 طلب دفعة واحدة استخدم measure.mjs، ولقياس قبل وبعد استخدم Postman Collection Runner.',
    loadResult: 'المتوسط {avg} مللي ثانية، 95% أقل من {p95} مللي ثانية، الفاشلة {failed} من {n}', guessResult: 'الردود بالترتيب: {codes}',
    guessHint: 'ظهور 404 خمس مرات ثم 429 يعني أن حدّ المحاولات يعمل.', proposedTarget: 'الهدف المقترح: 95% أقل من 300 مللي ثانية وبلا فشل (يُستبدل بعد مقابلة المعيد).',
  },
};

const Ctx = createContext(null);
export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => { try { return localStorage.getItem('lang') === 'ar' ? 'ar' : 'en'; } catch { return 'en'; } });
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try { localStorage.setItem('lang', lang); } catch { /* private mode: ignore */ }
  }, [lang]);
  const t = (key, vars = {}) => {
    const s = STRINGS[lang][key] ?? STRINGS.en[key] ?? key;
    return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  };
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);
