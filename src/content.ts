/**
 * All editable invitation copy lives here.
 * Set `eventISO` to null to hide the countdown.
 */
export const invitation = {
  couple: {
    groom: { name: 'عمرو' },
    bride: { name: 'ندى' },
  },

  opening: 'بسم الله نبدأ حكاية جديدة',
  bismillah: 'بسم الله الرحمن الرحيم',
  title: 'قراءة الفاتحة',
  heroTagline: ['بداية بخطوة ...', 'وأمل بأن يكتب الله لنا أجمل الأقدار'],
  revealTitle: 'دعوة لحضور قراءة الفاتحة',
  envelopeLead: 'لديك دعوة مميزة',
  envelopeCta: 'اضغط لفتح الدعوة',
  enterButton: 'ادخل الدعوة',

  /** Introductory message. The verse text is rendered exactly as written: do not edit it. */
  verse: {
    open: '﴿',
    close: '﴾',
    // The pause mark (ۚ) after بِاللَّهِ was removed on request; the words themselves are unchanged.
    text: 'وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ عَلَيْهِ تَوَكَّلْتُ وَإِلَيْهِ أُنِيبُ',
    reference: 'سورة هود – الآية 88',
    headline: ['بداية بخطوة ...', 'وأمل بأن يكتب الله لنا أجمل الأقدار'],
    message: ['على نية الخير بدأنا ... وبالله نرجو تمام الطريق'],
  },

  event: {
    heading: 'تفاصيل الحفل',
    // 2:30 PM Egypt time (UTC+2).
    eventISO: '2026-11-28T14:30:00+02:00' as string | null,
    date: 'السبت، 28 / 11 / 2026',
    time: '2:30 مساءً',
    location: 'الإسماعيلية - القنطرة',
    // Exact venue pin (Al Qantara, Ismailia).
    mapUrl: 'https://maps.google.com/?q=30.853506,32.311352',
    mapLabel: 'عرض الموقع',
  },

  closing: {
    line: 'وجودكم هو الفرحة الكاملة، ودعواتكم هي البداية المباركة.',
    thanks: 'في انتظاركم بكل الحب',
  },
} as const;
