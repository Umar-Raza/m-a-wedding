import { wedding, type EventKey, type GroomKey } from '@/config/wedding';

/** Admin mein events angrezi mein: "mehndi" -> "Mehndi" */
export const eventLabel = (key: string) => key.charAt(0).toUpperCase() + key.slice(1);

export const groomLabel = (key: string) => wedding.grooms[key as GroomKey]?.en ?? key;

export const eventOptions = wedding.events.map((e) => ({ key: e.key as EventKey, label: eventLabel(e.key), date: e.date }));
export const groomOptions = (Object.keys(wedding.grooms) as GroomKey[]).map((k) => ({ key: k, label: wedding.grooms[k].en }));
