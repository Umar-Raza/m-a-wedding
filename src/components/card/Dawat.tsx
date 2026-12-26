import { Fragment } from 'react';
import { wedding } from '@/config/wedding';
import { isFullFamily } from '@/lib/guest-form';
import type { Guest } from '@/lib/guests';
import { Divider, Edge } from './patterns';

/**
 * Dawat: kis ke naam (shart 1), kitne afraad (shart 2), aur kis bhai ki shadi.
 * Mehmaan ek bhai ka ho to "بیٹے" aur ek naam, dono ka ho to "بیٹوں" aur dono naam (DD-13).
 */
export function Dawat({ guest, grooms }: { guest: Guest; grooms: { name: string }[] }) {
  const { host, invite } = wedding;
  const many = grooms.length > 1;
  const full = isFullFamily(guest.familyCount);
  const family = full || guest.familyCount > 1;

  return (
    <section id="dawat" className="relative px-6 pt-20 pb-20 text-center">
      <Edge color="var(--color-maroon-deep)" />

      <div data-reveal>
        <p className="text-[1.05rem] text-gold-dark">بخدمت</p>
        <p className="text-[clamp(1.6rem,7.5vw,2rem)] leading-[1.9] text-balance text-maroon">
          {guest.name}
          {family && <span className="text-[0.8em] text-ink/80"> و اہلِ خانہ</span>}
        </p>
        <p className="mx-auto mt-4 w-fit rounded-full border border-gold px-5 pt-1 pb-0.5 text-[1.05rem] leading-loose">
          {full ? 'دعوت برائے پوری فیملی' : `دعوت برائے ${guest.familyCount} ${family ? 'افراد' : 'فرد'}`}
        </p>
      </div>

      <Divider className="my-10 text-gold" />

      <div data-reveal>
        <p className="text-[1.35rem]">{host}</p>
        <p className="text-[1.1rem] text-ink/85">{invite.before.replace('{beta}', many ? 'بیٹوں' : 'بیٹے')}</p>
      </div>

      <h1 className="my-2 text-[clamp(2.4rem,12vw,3rem)] leading-loose text-maroon" data-write>
        {/* Har naam (aur us se pehle ka "اور") ek saath rahe, tang screen par "حسین" akela neeche na jaye */}
        {grooms.map((g, i) => (
          <Fragment key={g.name}>
            {i > 0 && ' '}
            <span className="whitespace-nowrap">
              {i > 0 && <span className="text-[0.55em] text-gold-dark">اور </span>}
              {g.name}
            </span>
          </Fragment>
        ))}
      </h1>

      <p className="text-[1.1rem] whitespace-pre-line text-ink/85" data-reveal>
        {invite.after}
      </p>
    </section>
  );
}
