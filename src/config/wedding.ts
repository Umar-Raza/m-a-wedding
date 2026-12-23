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
    mazhar: { name: 'مظہر', en: 'Mazhar' },
    // PLACEHOLDER: Urdu hijje client se confirm karein (اذہان / اذان)
    azhan: { name: 'اذہان', en: 'Azhan' },
  },

  /** Dawat dene wale (walidain). PLACEHOLDER */
  host: 'میزبان کا نام',

  /** Dawat ke alfaaz. {beta} ki jagah "بیٹے" ya "بیٹوں" khud lagta hai. */
  invite: {
    before: 'اپنے پیارے {beta}',
    after: 'کی شادی خانہ آبادی کے پُرمسرت موقع پر\nآپ کی شرکت کے متمنی ہیں',
  },

  /** Card ke aakhir mein */
  closing: {
    label: 'منتظرِ نگاہ',
    name: 'اہلِ خانہ', // PLACEHOLDER: misal "اہلِ خانہ محمد …"
  },

  /**
   * Saare events dono bhaiyon ke saanjhe hain. Har mehmaan ke paas sirf in ki keys hoti hain.
   * date: YYYY-MM-DD, time/endTime: 24 ghante, Pakistan time.
   * PLACEHOLDER: tareekh, waqt, venue, address, map link.
   */
  events: [
    {
      key: 'mehndi',
      title: 'مہندی',
      date: '2027-02-18',
      time: '19:00',
      endTime: '23:00',
      meal: 'عشائیہ',
      venue: 'مارکی کا نام',
      address: 'پتہ یہاں آئے گا',
      mapUrl: '',
    },
    {
      key: 'baraat',
      title: 'بارات',
      date: '2027-02-20',
      time: '14:00',
      endTime: '17:00',
      meal: 'ظہرانہ',
      venue: 'مارکی کا نام',
      address: 'پتہ یہاں آئے گا',
      mapUrl: '',
    },
    {
      key: 'walima',
      title: 'ولیمہ',
      date: '2027-02-21',
      time: '13:00',
      endTime: '16:00',
      meal: 'ظہرانہ',
      venue: 'مارکی کا نام',
      address: 'پتہ یہاں آئے گا',
      mapUrl: '',
    },
  ],

  contact: {
    /** Call ke liye numbers. PLACEHOLDER */
    phones: ['0300-0000000'],
  },

  /**
   * Admin ka WhatsApp button ye paigham bhejta hai. {name} = mehmaan ka naam, {link} = us ka card.
   * PLACEHOLDER: client se pooch kar badlein.
   */
  share: {
    message: 'السلام علیکم\n{name}\nآپ کے لیے دعوت نامہ:\n{link}',
  },

  /** Card ke bilkul aakhir mein banane wale ka naam. Naam par click se is number ki WhatsApp chat khulti hai. */
  developer: {
    name: 'Muhammad Umar',
    whatsapp: '923107029087',
    message:
      'Assalam-o-Alaikum Umar! Maine Mazhar aur Azhan ka digital wedding card dekha, bohat acha laga. Mujhe bhi aisa card banwana hai.',
  },
} as const;

export type WeddingEvent = (typeof wedding.events)[number];
export type EventKey = WeddingEvent['key'];
export type GroomKey = keyof typeof wedding.grooms;

export const eventKeys = wedding.events.map((e) => e.key) as EventKey[];
export const groomKeys = Object.keys(wedding.grooms) as GroomKey[];
