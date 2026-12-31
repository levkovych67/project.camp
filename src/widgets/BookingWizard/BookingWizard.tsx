// src/widgets/BookingWizard/BookingWizard.tsx
// Сценарій вибору путівки: локація (3D-будиночок) → дати заїзду (календар) → діти й вік → контакти → підсумок.
// Чернетка зберігається в sessionStorage, тож оновлення сторінки не скидає вибір. Гроші на екрані — підказка:
// остаточні суми рахує сервер (POST /api/bookings).
'use client';

import { cloneElement, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CSSProperties, ReactElement } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ageOn, ageVerdict, formatRange, formatUAH, isISODate, normalizePhone, plural, quote, shiftDays,
} from '@/entities/camp/logic';
import type { Quote } from '@/entities/camp/logic';
import type { CampValue, LocationView, Pricing, ShiftView } from '@/entities/camp/types';
import type { Photo } from '@/shared/brand/photos';
import { DEMO_NOTICE, SITE } from '@/shared/site';
import { BoarStage } from '@/widgets/BoarStage/BoarStage';
import { Doodle } from '@/widgets/Brand/Doodle';
import { DrawnTitle } from '@/widgets/Brand/Lettering';
import { ModelView } from '@/widgets/ModelCard/ModelView';
import type { ModelVariant } from '@/widgets/models/registry';
import { Calendar } from './Calendar';
import { Chevron } from './Chevron';
import styles from './BookingWizard.module.scss';

type Props = {
  value: CampValue;
  /** Модель цінності, закріплена на головній */
  model: ModelVariant;
  /** Фото цінності з головної й спільне фото для екрана після надсилання */
  photo: Photo;
  donePhoto: Photo;
  /** Справжнє фото бази за слагом локації */
  places: Record<string, Photo | undefined>;
  locations: LocationView[];
  shifts: ShiftView[];
  pricing: Pricing;
  today: string;
  initialLocation?: string;
  /** Заїзд, обраний ще на сторінці бази */
  initialShift?: string;
  hasDemoShifts: boolean;
};

type Child = { name: string; birth: string };
type Draft = {
  step: number;
  location?: string;
  shift?: string;
  children: Child[];
  parent: { name: string; phone: string; email: string; telegram: string };
  transferCity: string;
  comment: string;
};
type Done = { number: string; totals: Quote; needsReview: boolean; payee: string | null };
type Errors = Record<string, string>;

const STEPS = ['Локація', 'Дати', 'Діти', 'Контакти', 'Підсумок'];
const EMPTY: Draft = {
  step: 0,
  children: [{ name: '', birth: '' }],
  parent: { name: '', phone: '', email: '', telegram: '' },
  transferCity: 'self',
  comment: '',
};
/** На якому кроці виправляти помилку з сервера */
const stepOfError = (key: string): number =>
  key === 'location' ? 0 : key === 'shift' ? 1 : key.startsWith('children') ? 2 : key === 'value' ? 0 : 3;

const Field = ({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactElement<{ 'aria-invalid'?: boolean }> }) => (
  <label className={styles.field} data-invalid={Boolean(error)}>
    <span>{label}</span>
    {cloneElement(children, { 'aria-invalid': Boolean(error) })}
    {error ? <em role="alert">{error}</em> : hint ? <small>{hint}</small> : null}
  </label>
);

/** Справжнє фото бази цілком, а під ним підпис із її 3D-будиночком: сцена нічого не закриває */
const Place = ({ location, photo, stage, children }: { location: LocationView; photo?: Photo; stage: string; children: ReactNode }) => (
  <div className={styles.place}>
    {photo && <Image src={photo.src} alt={photo.alt} placeholder="blur" unoptimized />}
    <ModelView
      className={styles.scene}
      sceneKey={`house/${location.model}`}
      label={`Будиночок локації «${location.name}»`}
      stage={stage}
      distance={6.9}
    />
    <div className={styles.placeName}>{children}</div>
  </div>
);

/** Межі «від–до» одним числом, якщо вони збігаються */
const span = (values: number[]): string => {
  const [min, max] = [Math.min(...values), Math.max(...values)];
  return min === max ? String(min) : `${min}–${max}`;
};

/** Вікові групи заїздів: «9–12 і 13–18 років». Групи, що перетинаються (13–17 і 13–18), зливаються в одну */
const ageGroups = (shifts: ShiftView[]): string => {
  const groups: { min: number; max: number }[] = [];
  for (const { min, max } of shifts.map((s) => s.ages).sort((a, b) => a.min - b.min)) {
    const last = groups.at(-1);
    if (last && min <= last.max) last.max = Math.max(last.max, max);
    else groups.push({ min, max });
  }
  return `${groups.map((g) => `${g.min}–${g.max}`).join(' і ')} років`;
};

export const BookingWizard = ({ value, model, photo, donePhoto, places, locations, shifts, pricing, today, initialLocation, initialShift, hasDemoShifts }: Props) => {
  const storageKey = `pt-draft-${value.slug}`;
  const [draft, setDraft] = useState<Draft>({ ...EMPTY, ...(initialLocation && { location: initialLocation, shift: initialShift, step: 1 }) });
  const [errors, setErrors] = useState<Errors>({});
  /** Лічильник невдалих спроб: кожна веде до першої помилки на екрані */
  const [failed, setFailed] = useState(0);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<Done | null>(null);
  const [restored, setRestored] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  // Чернетка з попереднього візиту; посилання з вибраною локацією (?l=) має пріоритет
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null') as Draft | null;
      if (saved && !initialLocation) setDraft({ ...EMPTY, ...saved });
    } catch {
      /* зіпсована чернетка — починаємо з чистої */
    }
    setRestored(true);
  }, [storageKey, initialLocation]);
  useEffect(() => {
    if (restored && !done) sessionStorage.setItem(storageKey, JSON.stringify(draft));
  }, [draft, restored, done, storageKey]);

  useEffect(() => {
    if (!failed) return;
    const problem = top.current?.querySelector<HTMLElement>("[data-invalid='true'] input, [role='alert']");
    problem?.scrollIntoView({ block: 'center' });
    if (problem instanceof HTMLInputElement) problem.focus({ preventScroll: true });
  }, [failed]);

  // Форми вже немає: читач екрана й клавіатура починають із повідомлення про надіслану заявку
  useEffect(() => {
    if (done) top.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [done]);

  const location = locations.find((l) => l.slug === draft.location);
  const ownShifts = useMemo(() => shifts.filter((s) => s.location === draft.location), [shifts, draft.location]);
  const shift = ownShifts.find((s) => s.id === draft.shift);
  const maxKids = Math.max(1, Math.min(pricing.maxChildren, shift?.seatsLeft ?? pricing.maxChildren));
  const transfer = pricing.transfers.find((t) => t.city === draft.transferCity);
  const totals = shift
    ? quote({ price: shift.price, deposit: shift.deposit, children: draft.children.length, transferOneWay: transfer?.oneWay })
    : null;

  const patch = (next: Partial<Draft>) => setDraft((d) => ({ ...d, ...next }));
  const goTo = (step: number) => {
    patch({ step });
    top.current?.scrollIntoView({ block: 'start' });
    // Екранний читач і клавіатура продовжують із нового кроку, а не з кнопки, якої вже немає
    requestAnimationFrame(() => top.current?.querySelector('h2')?.focus({ preventScroll: true }));
  };
  /** Виправлене поле перестає бути червоним одразу, а не після «Далі» */
  const clearErrors = (prefix: string, changed: object) =>
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([key]) => !Object.keys(changed).some((k) => key === `${prefix}.${k}`))));
  const setChild = (i: number, next: Partial<Child>) => {
    patch({ children: draft.children.map((c, j) => (j === i ? { ...c, ...next } : c)) });
    clearErrors(`children.${i}`, next);
  };
  const setParent = (next: Partial<Draft['parent']>) => {
    patch({ parent: { ...draft.parent, ...next } });
    clearErrors('parent', next);
  };
  const setShift = (id: string) => {
    patch({ shift: id });
    setErrors({});
  };
  const setCount = (count: number) => {
    const n = Math.max(1, Math.min(maxKids, count));
    patch({ children: Array.from({ length: n }, (_, i) => draft.children[i] ?? { name: '', birth: '' }) });
  };

  const childNote = (child: Child): { kind: 'ok' | 'exception' | 'no'; text: string } | null => {
    if (!shift || !isISODate(child.birth) || child.birth > today) return null;
    const age = ageOn(child.birth, shift.start);
    const kind = ageVerdict(child.birth, shift.start, shift.ages);
    if (kind === 'ok') return { kind, text: `На початок зміни буде ${age} — підходить.` };
    if (kind === 'exception') {
      return { kind, text: `На початок зміни буде ${age}, але ${shift.ages.min} виповниться протягом двох місяців. Заявку підтвердить менеджер.` };
    }
    return { kind, text: `Цей заїзд для ${shift.ages.min}–${shift.ages.max} років, а дитині на початок зміни буде ${age}.` };
  };

  /** Вік не підходить: ведемо туди, де є заїзд для цієї дитини, а не лишаємо саму відмову */
  const wayOut = (child: Child): ReactNode => {
    const fits = shifts.filter((s) => s.seatsLeft > 0 && ageVerdict(child.birth, s.start, s.ages) === 'ok');
    if (!fits.length) return <a href={SITE.telegram}>У цій путівці немає заїздів для цього віку. Спитати менеджера</a>;
    const here = fits.some((s) => s.location === draft.location);
    return (
      <button type="button" className={styles.secondary} onClick={() => { setErrors({}); goTo(here ? 1 : 0); }}>
        {here ? 'Обрати інші дати' : 'Обрати іншу локацію'}
      </button>
    );
  };

  const validate = (step: number): Errors => {
    const found: Errors = {};
    if (step === 0 && !location) found.location = 'Оберіть локацію.';
    if (step === 1 && !shift) found.shift = 'Оберіть заїзд у календарі або зі списку.';
    if (step === 2) {
      draft.children.forEach((child, i) => {
        if (child.name.trim().length < 2) found[`children.${i}.name`] = "Вкажіть ім'я дитини.";
        if (!isISODate(child.birth) || child.birth > today) found[`children.${i}.birth`] = 'Вкажіть дату народження.';
        else if (childNote(child)?.kind === 'no') found[`children.${i}.birth`] = childNote(child)?.text ?? '';
      });
    }
    if (step === 3) {
      if (draft.parent.name.trim().length < 2) found['parent.name'] = "Вкажіть ваше ім'я.";
      if (!normalizePhone(draft.parent.phone)) found['parent.phone'] = 'Вкажіть номер у форматі +380 XX XXX XX XX.';
      if (draft.parent.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(draft.parent.email.trim())) {
        found['parent.email'] = 'Перевірте адресу пошти.';
      }
    }
    return found;
  };
  const next = () => {
    const found = validate(draft.step);
    setErrors(found);
    if (Object.keys(found).length) setFailed((n) => n + 1);
    else goTo(draft.step + 1);
  };

  const submit = async () => {
    setSending(true);
    setErrors({});
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          value: value.slug,
          location: draft.location,
          shift: draft.shift,
          children: draft.children,
          parent: draft.parent,
          transferCity: draft.transferCity,
          comment: draft.comment,
        }),
      });
      const body = (await res.json()) as Done & { errors?: Errors };
      if (!res.ok) {
        const found = body.errors ?? { form: 'Не вдалося надіслати заявку.' };
        setErrors(found);
        const steps = Object.keys(found).filter((k) => k !== 'form').map(stepOfError);
        if (steps.length) goTo(Math.min(...steps));
        setFailed((n) => n + 1);
        return;
      }
      sessionStorage.removeItem(storageKey);
      setDone(body);
      top.current?.scrollIntoView({ block: 'start' });
    } catch {
      setErrors({ form: `Немає зв'язку із сервером. Спробуйте ще раз або зателефонуйте ${SITE.phoneLabel.replaceAll(' ', '\u00a0')}.` });
      setFailed((n) => n + 1);
    } finally {
      setSending(false);
    }
  };

  const theme = { '--stage': value.stage, '--stage-ink': value.ink } as CSSProperties;

  if (done && location && shift) {
    return (
      <div ref={top} className={styles.wizard} style={theme}>
        <section>
          <div className={styles.doneTiles}>
            <div className={styles.doneField}>
              <h1 className={styles.doneTitle} tabIndex={-1}>
                Заявку <span className={styles.whole}>{done.number}</span> надіслано
              </h1>
              <p>
                {location.name}, <span className={styles.whole}>{formatRange(shift.start, shift.end)}</span>. Менеджер зателефонує
                на {normalizePhone(draft.parent.phone)}, підтвердить місце й надішле реквізити для авансу.
              </p>
            </div>
            <div className={styles.doneTeam}>
              <Image src={donePhoto.src} alt={donePhoto.alt} placeholder="blur" unoptimized />
            </div>
            <div className={styles.photo}>
              <Image src={photo.src} alt={photo.alt} placeholder="blur" unoptimized />
              <Doodle kind={value.slug} className={styles.doodle} />
            </div>
            <BoarStage className={styles.doneBoar} />
          </div>
          <div className={styles.review}>
            <dl className={styles.bill}>
              <div>
                <dt>Вартість зміни</dt>
                <dd>{formatUAH(done.totals.total)}</dd>
              </div>
              <div>
                <dt>Аванс, що закріплює місце</dt>
                <dd>{formatUAH(done.totals.deposit)}</dd>
              </div>
              <div>
                <dt>Решта — за день до зміни або під час передачі дитини на трансфер</dt>
                <dd>{formatUAH(done.totals.remainder)}</dd>
              </div>
              {done.totals.transfer > 0 && (
                <div>
                  <dt>Трансфер туди й назад, оплачується окремо</dt>
                  <dd>{formatUAH(done.totals.transfer)}</dd>
                </div>
              )}
            </dl>
            <div>
              {done.needsReview && <p className={styles.note}>Вік однієї з дітей — у межах винятку, тож рішення за менеджером.</p>}
              <p className={styles.note}>
                {done.payee
                  ? `Отримувач платежу — ${done.payee}, якому належить локація «${location.name}».`
                  : `Платіж приймає ФОП, якому належить локація «${location.name}». Реквізити надішле менеджер.`}{' '}
                Зараз нічого не списано.
              </p>
              <div className={styles.doneActions}>
                <Link className={styles.primary} href="/">
                  На головну
                </Link>
                <a className={styles.secondary} href={SITE.telegram}>
                  Написати в Telegram
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div ref={top} className={styles.wizard} style={theme}>
      <header className={styles.head} data-first={draft.step === 0}>
        <p className={styles.crumb}>
          <Link href={`/#${value.slug}`}>Усі путівки</Link>
        </p>
        <h1 className={styles.title}>
          <span className={styles.titleWord} aria-hidden="true">
            Путівка
          </span>
          <DrawnTitle
            lines={[value.title]}
            text={`Путівка «${value.title}»`}
            tint={value.title.length}
            className={styles.lettering}
          />
        </h1>
        {draft.step === 0 && (
          <>
            <div className={styles.about}>
              <p>{value.pitch}</p>
              {shifts.length > 0 && (
                <ul className={styles.facts}>
                  <li>
                    <strong>{span(shifts.map((s) => shiftDays(s.start, s.end)))} днів</strong> у Карпатах
                  </li>
                  <li>
                    <strong>{span(shifts.flatMap((s) => [s.ages.min, s.ages.max]))} років</strong> залежно від заїзду
                  </li>
                  <li>
                    <strong>від {formatUAH(Math.min(...shifts.map((s) => s.price)))}</strong> за дитину
                  </li>
                </ul>
              )}
            </div>
            <div className={styles.visual}>
              <ModelView
                className={styles.scene}
                sceneKey={`${value.slug}/${model.key}`}
                label={`3D-модель «${model.title}» для цінності «${value.title}»`}
                stage={value.stage}
                spin="sway"
                night={value.slug === 'dukhovnist'}
              />
              <div className={styles.photo}>
                <Image src={photo.src} alt={photo.alt} placeholder="blur" unoptimized />
                <Doodle kind={value.slug} className={styles.doodle} />
              </div>
            </div>
          </>
        )}
        <ol className={styles.steps}>
          {STEPS.map((label, i) => (
            <li key={label} data-state={i === draft.step ? 'current' : i < draft.step ? 'done' : 'next'}>
              {i < draft.step ? (
                <button type="button" onClick={() => goTo(i)}>
                  <b>{label}</b>
                </button>
              ) : (
                <span aria-current={i === draft.step ? 'step' : undefined}>
                  <b>{label}</b>
                </span>
              )}
            </li>
          ))}
        </ol>
      </header>

      {errors.form && (
        <p className={styles.formError} role="alert">
          {errors.form}
        </p>
      )}

      {draft.step === 0 && (
        <section aria-labelledby="step-location">
          <h2 id="step-location" tabIndex={-1} className={styles.stepTitle}>
            Оберіть локацію
          </h2>
          <p className={styles.stepLead}>Далі покажемо її дати й вільні місця.</p>
          <div className={styles.houses}>
            {locations.map((l) => {
              const own = shifts.filter((s) => s.location === l.slug);
              return (
                <article key={l.slug} className={styles.house} data-selected={l.slug === draft.location}>
                  <Place location={l} photo={places[l.slug]} stage={value.stage}>
                    <h3>{l.name}</h3>
                    <p className={styles.houseWhere}>
                      {l.village}, <span className={styles.whole}>{l.region.split(' ')[0]}</span> область
                    </p>
                  </Place>
                  <p className={styles.houseAbout}>{l.about}</p>
                  <p className={styles.houseFacts}>
                    {own.length > 0 && <strong>{ageGroups(own)}</strong>}
                    {/* Рядок, а не капсули: округле на цьому сайті натискається */}
                    <span>
                      до {l.capacity} дітей, {l.amenities.slice(0, 3).map((x) => x.replace(/^[А-ЯІЇЄҐ]/, (ch) => ch.toLowerCase())).join(', ')}
                    </span>
                  </p>
                  <button
                    type="button"
                    className={styles.primary}
                    disabled={!own.length}
                    onClick={() => {
                      patch({ location: l.slug, shift: l.slug === draft.location ? draft.shift : undefined });
                      setErrors({});
                      goTo(1);
                    }}>
                    {own.length
                      ? `Обрати: ${own.length} ${plural(own.length, ['заїзд', 'заїзди', 'заїздів'])}`
                      : 'Заїздів поки немає'}
                  </button>
                </article>
              );
            })}
          </div>
          {errors.location && (
            <p className={styles.formError} role="alert">
              {errors.location}
            </p>
          )}
        </section>
      )}

      {draft.step === 1 && location && (
        <section aria-labelledby="step-dates">
          <h2 id="step-dates" tabIndex={-1} className={styles.stepTitle}>
            {location.name}: дати заїзду
          </h2>
          {hasDemoShifts && (
            <p className={styles.demo}>
              {DEMO_NOTICE}
            </p>
          )}
          <div className={styles.dates}>
            <Calendar key={location.slug} shifts={ownShifts} selected={draft.shift} onSelect={setShift} />
            <ul className={styles.shiftList}>
              {ownShifts.map((s) => (
                <li key={s.id}>
                  <label className={styles.shift} data-selected={s.id === draft.shift} data-full={s.seatsLeft === 0}>
                    <input
                      type="radio"
                      name="shift"
                      checked={s.id === draft.shift}
                      disabled={s.seatsLeft === 0}
                      onChange={() => setShift(s.id)}
                    />
                    <span className={styles.shiftMain}>
                      <strong>{formatRange(s.start, s.end)}</strong>
                      <span>
                        {s.name}, <span className={styles.whole}>{shiftDays(s.start, s.end)} днів</span>
                      </span>
                    </span>
                    <span className={styles.shiftAge}>{s.ages.min}–{s.ages.max} років</span>
                    <span className={styles.shiftPrice}>
                      <strong>{formatUAH(s.price)}</strong>
                      <span>
                        {s.seatsLeft === 0 ? 'місць немає' : s.seatsLeft <= 10 ? `лишилось ${s.seatsLeft}` : 'є місця'}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
            <div className={styles.chosenHouse}>
              <Place location={location} photo={places[location.slug]} stage={value.stage}>
                <p className={styles.houseWhere}>
                  {location.village}, <span className={styles.whole}>{location.region}</span>
                </p>
              </Place>
            </div>
          </div>
          {errors.shift && (
            <p className={styles.formError} role="alert">
              {errors.shift}
            </p>
          )}
        </section>
      )}

      {draft.step === 2 && shift && (
        <section aria-labelledby="step-kids">
          <h2 id="step-kids" tabIndex={-1} className={styles.stepTitle}>
            Хто їде
          </h2>
          <div className={styles.kidsLayout}>
            <div className={styles.kidsAside}>
              <p className={styles.ageBanner}>
                Заїзд <span className={styles.whole}>{formatRange(shift.start, shift.end)}</span> — для дітей{' '}
                <strong>{shift.ages.min}–{shift.ages.max} років</strong>
              </p>
              <div className={styles.counter}>
                <span id="kids-count">Кількість дітей</span>
                <div role="group" aria-labelledby="kids-count">
                  <button type="button" onClick={() => setCount(draft.children.length - 1)} disabled={draft.children.length <= 1} aria-label="Менше дітей">
                    −
                  </button>
                  <output aria-live="polite">{draft.children.length}</output>
                  <button type="button" onClick={() => setCount(draft.children.length + 1)} disabled={draft.children.length >= maxKids} aria-label="Більше дітей">
                    +
                  </button>
                </div>
                <small>
                  {shift.seatsLeft < pricing.maxChildren
                    ? `На заїзді лишилось місць: ${shift.seatsLeft}.`
                    : `В одній заявці — до ${pricing.maxChildren} дітей.`}
                </small>
              </div>
            </div>
            <div>
              {errors.children && (
                <p className={styles.formError} role="alert">
                  {errors.children}
                </p>
              )}
              <div className={styles.kids}>
                {draft.children.map((child, i) => {
                  const note = childNote(child);
                  // Поки рік дописують, дата вже «справжня», але ще не та: про вік мовчимо
                  const wrongAge = note?.kind === 'no' && child.birth > '1990' ? note.text : undefined;
                  const birthError = errors[`children.${i}.birth`] ?? wrongAge;
                  return (
                    <fieldset key={i} className={styles.kid}>
                      <legend>{draft.children.length > 1 ? `Дитина ${i + 1}` : 'Дитина'}</legend>
                      <Field label="Ім'я та прізвище" error={errors[`children.${i}.name`]}>
                        <input value={child.name} onChange={(e) => setChild(i, { name: e.target.value })} autoComplete="off" />
                      </Field>
                      <Field label="Дата народження" error={birthError}>
                        <input type="date" value={child.birth} max={today} onChange={(e) => setChild(i, { birth: e.target.value })} />
                      </Field>
                      {wrongAge && <div className={styles.wayOut}>{wayOut(child)}</div>}
                      {note && note.kind !== 'no' && !birthError && (
                        <p className={styles.verdict} data-kind={note.kind} role="status">
                          {note.text}
                        </p>
                      )}
                    </fieldset>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {draft.step === 3 && (
        <section aria-labelledby="step-contacts">
          <h2 id="step-contacts" tabIndex={-1} className={styles.stepTitle}>
            Як із вами зв'язатися
          </h2>
          <div className={styles.contacts}>
            <div className={styles.form}>
              <Field label="Ваше ім'я" error={errors['parent.name']}>
                <input value={draft.parent.name} onChange={(e) => setParent({ name: e.target.value })} autoComplete="name" />
              </Field>
              <Field label="Телефон" error={errors['parent.phone']}>
                <input
                  type="tel"
                  inputMode="tel"
                  placeholder="+380"
                  value={draft.parent.phone}
                  onChange={(e) => setParent({ phone: e.target.value })}
                  autoComplete="tel"
                />
              </Field>
              <Field label="Пошта, якщо зручно" error={errors['parent.email']}>
                <input
                  type="email"
                  value={draft.parent.email}
                  onChange={(e) => setParent({ email: e.target.value })}
                  autoComplete="email"
                />
              </Field>
              <Field label="Telegram, якщо зручно" hint="Нік або номер">
                <input value={draft.parent.telegram} onChange={(e) => setParent({ telegram: e.target.value })} />
              </Field>
              <Field label="Що нам важливо знати" hint="Алергії, харчування, з ким поселити — усе, що вважаєте потрібним">
                <textarea rows={3} value={draft.comment} onChange={(e) => patch({ comment: e.target.value })} />
              </Field>
            </div>
            <fieldset className={styles.transfer}>
              <legend>Трансфер до табору</legend>
              <p>Збираємо дітей у визначеній точці й разом їдемо до табору, дорослий супровід усю дорогу. Ціна — в один бік.</p>
              {[...pricing.transfers.map((t) => ({ id: t.city, label: t.city, price: t.oneWay === 0 ? 'безкоштовно' : formatUAH(t.oneWay) })), { id: 'self', label: 'Доберемося самі', price: '' }].map((t) => (
                <label key={t.id} data-selected={draft.transferCity === t.id}>
                  <input type="radio" name="transfer" checked={draft.transferCity === t.id} onChange={() => patch({ transferCity: t.id })} />
                  <span>{t.label}</span>
                  <span>{t.price}</span>
                </label>
              ))}
              {errors.transferCity && <em role="alert">{errors.transferCity}</em>}
            </fieldset>
          </div>
        </section>
      )}

      {draft.step === 4 && location && shift && totals && (
        <section aria-labelledby="step-summary">
          <h2 id="step-summary" tabIndex={-1} className={styles.stepTitle}>
            Перевірте заявку
          </h2>
          <div className={styles.review}>
            <dl className={styles.summary}>
              <div>
                <dt>Путівка</dt>
                <dd>{value.title}</dd>
              </div>
              <div>
                <dt>Локація</dt>
                <dd>
                  {location.name}, {location.village}
                </dd>
              </div>
              <div>
                <dt>Дати</dt>
                <dd>
                  {formatRange(shift.start, shift.end)}, {shiftDays(shift.start, shift.end)} днів
                </dd>
              </div>
              <div>
                <dt>Вікова категорія</dt>
                <dd>
                  {shift.ages.min}–{shift.ages.max} років
                </dd>
              </div>
              <div>
                <dt>{plural(draft.children.length, ['Дитина', 'Діти', 'Діти'])}</dt>
                <dd>
                  {draft.children.map((c, i) => (
                    <span key={i} className={styles.person}>
                      {c.name.trim()}&nbsp;({ageOn(c.birth, shift.start)})
                    </span>
                  ))}
                </dd>
              </div>
              <div>
                <dt>Трансфер</dt>
                <dd>{draft.transferCity === 'self' ? 'Доберемося самі' : `${draft.transferCity}, туди й назад`}</dd>
              </div>
              <div>
                <dt>Контакт</dt>
                <dd>
                  {draft.parent.name.trim()}, <span className={styles.whole}>{normalizePhone(draft.parent.phone)}</span>
                </dd>
              </div>
              {[
                ['Пошта', draft.parent.email],
                ['Telegram', draft.parent.telegram],
                ['Важливо знати', draft.comment],
              ].map(([label, text]) => text.trim() && (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd className={styles.typed}>{text.trim()}</dd>
                </div>
              ))}
            </dl>
            <div>
              <dl className={styles.bill}>
                <div>
                  <dt>
                    Зміна: {formatUAH(shift.price)} × {draft.children.length}
                  </dt>
                  <dd>{formatUAH(totals.total)}</dd>
                </div>
                <div>
                  <dt>Аванс після підтвердження менеджером</dt>
                  <dd>{formatUAH(totals.deposit)}</dd>
                </div>
                <div>
                  <dt>Решта — за день до зміни</dt>
                  <dd>{formatUAH(totals.remainder)}</dd>
                </div>
                {totals.transfer > 0 && (
                  <div>
                    <dt>Трансфер туди й назад, окремо</dt>
                    <dd>{formatUAH(totals.transfer)}</dd>
                  </div>
                )}
              </dl>
              <p className={styles.note}>Заявка нічого не списує. Місце закріплюється, коли менеджер підтвердить заїзд і ви сплатите аванс.</p>
            </div>
          </div>
        </section>
      )}

      <footer className={styles.nav}>
        {draft.step > 0 && draft.step < 4 && location && (
          <p className={styles.chosen}>
            <strong data-place>{location.name}</strong>
            {shift && <span>{formatRange(shift.start, shift.end)}</span>}
            {shift && <span className={styles.whole}>{shift.ages.min}–{shift.ages.max} років</span>}
            {totals && <span className={styles.whole}>{formatUAH(totals.total)}</span>}
          </p>
        )}
        {draft.step === 4 && totals && (
          <p className={styles.chosen} data-total>
            <span>Разом</span>
            <strong className={styles.whole}>{formatUAH(totals.total)}</strong>
          </p>
        )}
        {draft.step > 0 && (
          <button type="button" className={`${styles.secondary} ${styles.back}`} onClick={() => goTo(draft.step - 1)} disabled={sending}>
            <Chevron to="back" />
            <span>Назад</span>
          </button>
        )}
        {draft.step > 0 && draft.step < 4 && (
          <button type="button" className={styles.primary} onClick={next}>
            Далі
          </button>
        )}
        {draft.step === 4 && (
          <button type="button" className={`${styles.primary} ${styles.submit}`} onClick={submit} disabled={sending}>
            {sending ? 'Надсилаємо…' : 'Надіслати заявку'}
          </button>
        )}
      </footer>
    </div>
  );
};
