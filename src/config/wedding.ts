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
   * label: card par waqt se pehle English mein ("Dinner: 8:00 PM", "Departure: 6:00 PM").
   * Tareekh, venue, waqt aur map link client ne diye (2026-12-25/26).
   * endTime client ne nahi bataya, andaza hai: sirf calendar aur countdown ke "khatam" ke liye.
   */
  events: [
    {
      key: 'mehndi',
      title: 'مہندی',
      en: 'Mehndi',
      date: '2027-01-31',
      time: '20:00',
      endTime: '23:30',
      label: 'Dinner',
      venue: 'رہائش گاہ',
      address: 'بدر کالونی، گلی نمبر 3، نزد ثانی چوک',
      mapUrl: 'https://maps.app.goo.gl/3ZQ82pqgHAReKdRJ8',
    },
    {
      key: 'baraat',
      title: 'بارات',
      en: 'Baraat',
      date: '2027-02-01',
      // Baraat ghar (mehndi wala pata) se 6 baje rawana hogi
      time: '18:00',
      endTime: '23:30',
      label: 'Departure',
      venue: 'رہائش گاہ',
      address: 'بدر کالونی، گلی نمبر 3، نزد ثانی چوک',
      mapUrl: 'https://maps.app.goo.gl/3ZQ82pqgHAReKdRJ8',
    },
    {
      key: 'walima',
      title: 'ولیمہ',
      en: 'Walima',
      date: '2027-02-02',
      time: '20:00',
      endTime: '23:30',
      label: 'Dinner',
      venue: 'جنت فارم ہاؤس',
      // Farm house ke card par: "Bari 79 Metro Pul Road Furniture Market Fsd."
      address: 'بڑی اناسی، میٹرو پل روڈ، فرنیچر مارکیٹ، فیصل آباد',
      mapUrl: 'https://maps.app.goo.gl/AsXDbYiwtocJToXz8',
    },
  ],

  contact: {
    /** Call ke liye numbers, card par isi tarteeb mein */
    phones: [
      { name: 'افضال حسین', number: '0305-7373004' },
      { name: 'اظہر حسین', number: '0309-6687249' },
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
