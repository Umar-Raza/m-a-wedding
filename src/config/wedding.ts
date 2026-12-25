/**
 * ============================================================
 *  SHADI KI SAARI DETAILS YAHAN HAIN (DD-05)
 *  Event, venue ya dawat ke alfaaz badalne hon to sirf ye file badlein.
 *  "PLACEHOLDER" wali har cheez client se poochni hai (plan.md §10).
 * ============================================================
 */

export const wedding = {
  /** Do bhaiyon ki shadi. Card par sirf dulhe ka naam, dulhan ka nahi (DD-13). */
  grooms: {
    mazhar: { name: 'مظہر حسین', en: 'Mazhar' },
    // Key `azhan` purani hai (naam pehle "Azhan" samjha gaya tha). DB mein mehmaanon ke saath yahi key save hai,
    // is liye ise na badlein; sirf name/en badlein.
    azhan: { name: 'اظہر حسین', en: 'Azhar' },
  },

  /** Dawat dene wale (walidain) */
  host: 'محمد نعیم اور اہلِ خانہ',

  /** Dawat ke alfaaz. {beta} ki jagah "بیٹے" ya "بیٹوں" khud lagta hai. */
  invite: {
    before: 'اپنے پیارے {beta}',
    after: 'کی شادی خانہ آبادی کے پُرمسرت موقع پر\nآپ کی شرکت کے متمنی ہیں',
  },

  /** Card ke aakhir mein */
  closing: {
    label: 'منتظرِ نگاہ',
    name: 'محمد نعیم اور اہلِ خانہ',
  },

  /**
   * Saare events dono bhaiyon ke saanjhe hain. Har mehmaan ke paas sirf in ki keys hoti hain.
   * date: YYYY-MM-DD, time/endTime: 24 ghante, Pakistan time.
   * Tareekh aur venue client ne diye (2026-12-25).
   * PLACEHOLDER: waqt (time/endTime) aur map link abhi baaqi; client baad mein dega.
   */
  events: [
    {
      key: 'mehndi',
      title: 'مہندی',
      date: '2027-01-31',
      time: '19:00', // PLACEHOLDER
      endTime: '23:00', // PLACEHOLDER
      meal: 'عشائیہ',
      venue: 'رہائش گاہ',
      address: 'بدر کالونی، گلی نمبر 3، نزد ثانی چوک',
      mapUrl: '',
    },
    {
      key: 'baraat',
      title: 'بارات',
      date: '2027-02-01',
      time: '19:00', // PLACEHOLDER (baraat ke saath dinner hai, is liye shaam rakhi)
      endTime: '23:00', // PLACEHOLDER
      // Baraat ghar se rawana hogi (mehndi wala pata).
      meal: 'عشائیہ',
      venue: 'رہائش گاہ سے روانگی',
      address: 'بدر کالونی، گلی نمبر 3، نزد ثانی چوک',
      mapUrl: '',
    },
    {
      key: 'walima',
      title: 'ولیمہ',
      date: '2027-02-02',
      time: '13:00', // PLACEHOLDER
      endTime: '16:00', // PLACEHOLDER
      meal: 'ظہرانہ',
      venue: 'جنت فارم ہاؤس',
      // Farm house ke card par: "Bari 79 Metro Pul Road Furniture Market Fsd."
      address: 'بڑی اناسی، میٹرو پل روڈ، فرنیچر مارکیٹ، فیصل آباد',
      mapUrl: '',
    },
  ],

  contact: {
    /** Call ke liye numbers, card par isi tarteeb mein */
    phones: [
      { name: 'افضال حسین', number: '0305-7373004' },
      { name: 'اظہر حسین', number: '0309-6687249' },
      { name: 'مظہر حسین', number: '0315-2639800' },
    ],
  },

  /**
   * Admin ka WhatsApp button ye paigham bhejta hai. {name} = mehmaan ka naam, {link} = us ka card.
   */
  share: {
    message: 'السلام علیکم\n{name}\nآپ کے لیے شادی کا دعوت نامہ:\n{link}',
  },

  /** Card ke bilkul aakhir mein banane wale ka naam. Naam par click se is number ki WhatsApp chat khulti hai. */
  developer: {
    name: 'Muhammad Umar',
    whatsapp: '923107029087',
    message:
      'Assalam-o-Alaikum Umar! Maine Mazhar aur Azhar ka digital wedding card dekha, bohat acha laga. Mujhe bhi aisa card banwana hai.',
  },
} as const;

export type WeddingEvent = (typeof wedding.events)[number];
export type EventKey = WeddingEvent['key'];
export type GroomKey = keyof typeof wedding.grooms;

export const eventKeys = wedding.events.map((e) => e.key) as EventKey[];
export const groomKeys = Object.keys(wedding.grooms) as GroomKey[];
