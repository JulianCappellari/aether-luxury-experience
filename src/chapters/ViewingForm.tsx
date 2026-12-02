'use client';

import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import {
  emptyRequest, FIELD_ORDER, LIMITS, normalize, validateField, validateRequest, visitTypeLabels, windowLabels,
  VISIT_TYPES, VISIT_WINDOWS, type FieldErrors, type FieldName, type ViewingRequest, type VisitType, type VisitWindow,
} from '@/lib/validation';
import { play } from '@/lib/sound';
import s from './ViewingForm.module.css';

const subscribeNoop = () => () => {};

/** The concierge asks in three short steps; without JavaScript all three show at once. */
const STEPS: { title: string; hint: string; fields: FieldName[] }[] = [
  { title: 'How shall we address you?', hint: 'Step 1 of 3 · You', fields: ['name', 'email', 'phone'] },
  { title: 'When, and how?', hint: 'Step 2 of 3 · The visit', fields: ['window', 'visitType'] },
  { title: 'Anything we should prepare?', hint: 'Step 3 of 3 · Details', fields: ['message', 'consent'] },
];

const FIELD_LABELS: Record<FieldName, string> = {
  name: 'Full name', email: 'Email', phone: 'Phone', window: 'Preferred window', visitType: 'Visit type', message: 'Message', consent: 'Demonstration notice',
};

/**
 * Demonstration form. Validates on blur and on submit, announces errors with
 * a focusable summary, and on success says plainly that nothing was sent or
 * stored. Values live only in component state until the page is reloaded.
 */
export function ViewingForm() {
  const uid = useId();
  const [values, setValues] = useState<ViewingRequest>(emptyRequest);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [submitted, setSubmitted] = useState<ViewingRequest | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const [showSummary, setShowSummary] = useState(false);
  const [step, setStep] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const stepChanged = useRef(false);
  const [animate, setAnimate] = useState(false);

  // The submit button stays disabled until hydration so a no-JS submit can
  // never place personal data in a URL.
  const ready = useSyncExternalStore(subscribeNoop, () => true, () => false);

  useEffect(() => { if (submitted) successRef.current?.focus(); }, [submitted]);
  // Moving to another step puts focus on its first field (not on first mount).
  useEffect(() => {
    if (!stepChanged.current) return;
    formRef.current?.querySelector<HTMLElement>('[data-step-active] input, [data-step-active] select, [data-step-active] textarea')?.focus({ preventScroll: true });
  }, [step]);

  const id = (field: FieldName) => `${uid}-${field}`;
  const errorId = (field: FieldName) => `${uid}-${field}-error`;

  const update = <K extends FieldName>(field: K, value: ViewingRequest[K]) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (touched[field]) setErrors((e) => ({ ...e, [field]: validateField(field, next) }));
  };

  const blur = (field: FieldName) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors((e) => ({ ...e, [field]: validateField(field, values) }));
  };

  const stepOf = (field: FieldName) => Math.max(0, STEPS.findIndex((st) => st.fields.includes(field)));

  /** Validate only this step's fields; advance when clean. */
  const advance = () => {
    const fields = STEPS[step]!.fields;
    const found: FieldErrors = {};
    fields.forEach((f) => { const e = validateField(f, values); if (e) found[f] = e; });
    setErrors((prev) => ({ ...prev, ...Object.fromEntries(fields.map((f) => [f, found[f]])) }));
    setTouched((t) => ({ ...t, ...Object.fromEntries(fields.map((f) => [f, true])) }));
    if (Object.keys(found).length > 0) {
      setShowSummary(true);
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setShowSummary(false);
    stepChanged.current = true;
    setAnimate(true);
    setStep(step + 1);
  };

  const back = () => { stepChanged.current = true; setAnimate(true); setShowSummary(false); setStep((n) => Math.max(0, n - 1)); };

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (ready && step < STEPS.length - 1) { advance(); return; }
    const found = validateRequest(values);
    setErrors(found);
    setTouched(Object.fromEntries(FIELD_ORDER.map((f) => [f, true])));
    if (Object.keys(found).length > 0) {
      setShowSummary(true);
      const firstBad = FIELD_ORDER.find((f) => found[f]);
      if (ready && firstBad && stepOf(firstBad) !== step) { stepChanged.current = false; setStep(stepOf(firstBad)); }
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setShowSummary(false);
    play('lights');
    setSubmitted(normalize(values));
  };

  const reset = () => {
    setValues(emptyRequest);
    setErrors({});
    setTouched({});
    setSubmitted(null);
    setShowSummary(false);
    setStep(0);
    stepChanged.current = false;
  };

  const errorList = FIELD_ORDER.filter((f) => errors[f]);
  const describedBy = (field: FieldName, hint?: string) =>
    [hint, errors[field] ? errorId(field) : undefined].filter(Boolean).join(' ') || undefined;

  if (submitted) {
    const firstName = submitted.name.split(' ')[0];
    return (
      <div className={s.success} role="status">
        <p className="label chapter-mark">Request composed</p>
        <h3 ref={successRef} tabIndex={-1} className={s.successTitle}>
          Thank you, {firstName}.
        </h3>
        <p className={s.successText}>
          Your request for a <strong>{windowLabels[submitted.window as VisitWindow].toLowerCase()}</strong>{' '}
          {submitted.visitType === 'in-person' ? 'visit in person' : 'guided virtual walkthrough'} has been composed.
        </p>
        <p className={s.demoNotice}>
          <strong>Demonstration only.</strong> Vesper Lake Residence is fictional, so nothing was sent, stored or shared.
          Your details existed only in this page and are discarded when you reload or start over.
        </p>
        <button type="button" className="btn btn--solid" onClick={reset}>Start over</button>
      </div>
    );
  }

  return (
    <form ref={formRef} className={s.form} onSubmit={onSubmit} noValidate aria-describedby={`${uid}-demo`} method="post">
      <p id={`${uid}-demo`} className={s.demoBanner}>
        <span className={`label ${s.demoTag}`}>Demo</span>
        This form validates your entry but sends and stores nothing. <a className="u-link" href="/privacy/">Privacy</a>
      </p>

      {showSummary && errorList.length > 0 && (
        <div ref={summaryRef} className={s.summary} tabIndex={-1} role="alert" aria-labelledby={`${uid}-summary-title`}>
          <h3 id={`${uid}-summary-title`} className={s.summaryTitle}>
            Please review {errorList.length === 1 ? 'one field' : `${errorList.length} fields`}
          </h3>
          <ul>
            {errorList.map((f) => (
              <li key={f}><a href={`#${id(f)}`} onClick={(e) => { e.preventDefault(); document.getElementById(id(f))?.focus(); }}>{FIELD_LABELS[f]}: {errors[f]}</a></li>
            ))}
          </ul>
        </div>
      )}

      <div className={s.progress} aria-hidden={!ready}>
        <p className={'label ' + s.stepHint} role="status" aria-live="polite">{STEPS[step]!.hint}</p>
        <div className={s.bars}>
          {STEPS.map((_, n) => <span key={n} className={s.bar} data-done={n <= step ? '' : undefined} />)}
        </div>
      </div>

      <div className={s.step} data-step-active={step === 0 || !ready ? '' : undefined} hidden={ready && step !== 0} data-anim={animate ? '' : undefined}>
        <h3 className={s.stepTitle}>{STEPS[0]!.title}</h3>
      <div className={s.row}>
        <div className={s.field} data-invalid={errors.name ? '' : undefined}>
          <label htmlFor={id('name')}>Full name <span className={s.req}>Required</span></label>
          <input
            id={id('name')} name="name" type="text" autoComplete="name" required maxLength={LIMITS.nameMax + 20}
            value={values.name} onChange={(e) => update('name', e.target.value)} onBlur={() => blur('name')}
            aria-invalid={errors.name ? true : undefined} aria-describedby={describedBy('name')}
          />
          {errors.name && <p id={errorId('name')} className={s.error}>{errors.name}</p>}
        </div>
        <div className={s.field} data-invalid={errors.email ? '' : undefined}>
          <label htmlFor={id('email')}>Email <span className={s.req}>Required</span></label>
          <input
            id={id('email')} name="email" type="email" inputMode="email" autoComplete="email" required spellCheck={false}
            value={values.email} onChange={(e) => update('email', e.target.value)} onBlur={() => blur('email')}
            aria-invalid={errors.email ? true : undefined} aria-describedby={describedBy('email')}
          />
          {errors.email && <p id={errorId('email')} className={s.error}>{errors.email}</p>}
        </div>
      </div>
      <div className={s.row}>
        <div className={s.field} data-invalid={errors.phone ? '' : undefined}>
          <label htmlFor={id('phone')}>Phone <span className={s.opt}>Optional</span></label>
          <input
            id={id('phone')} name="phone" type="tel" inputMode="tel" autoComplete="tel"
            value={values.phone} onChange={(e) => update('phone', e.target.value)} onBlur={() => blur('phone')}
            aria-invalid={errors.phone ? true : undefined} aria-describedby={describedBy('phone')}
          />
          {errors.phone && <p id={errorId('phone')} className={s.error}>{errors.phone}</p>}
        </div>
      </div>
      </div>

      <div className={s.step} data-step-active={step === 1 || !ready ? '' : undefined} hidden={ready && step !== 1} data-anim={animate ? '' : undefined}>
        <h3 className={s.stepTitle}>{STEPS[1]!.title}</h3>
      <div className={s.row}>
        <div className={s.field} data-invalid={errors.window ? '' : undefined}>
          <label htmlFor={id('window')}>Preferred window <span className={s.req}>Required</span></label>
          <div className={s.selectWrap}>
            <select
              id={id('window')} name="window" required value={values.window}
              onChange={(e) => update('window', e.target.value)} onBlur={() => blur('window')}
              aria-invalid={errors.window ? true : undefined} aria-describedby={describedBy('window')}
            >
              <option value="">Select a window</option>
              {VISIT_WINDOWS.map((w) => <option key={w} value={w}>{windowLabels[w]}</option>)}
            </select>
          </div>
          {errors.window && <p id={errorId('window')} className={s.error}>{errors.window}</p>}
        </div>
      </div>

      <fieldset className={s.fieldset} data-invalid={errors.visitType ? '' : undefined} aria-describedby={describedBy('visitType')}>
        <legend>Visit type <span className={s.req}>Required</span></legend>
        <div className={s.choices}>
          {VISIT_TYPES.map((t, i) => (
            <label key={t} className={s.choice}>
              <input
                id={i === 0 ? id('visitType') : undefined}
                type="radio" name="visitType" value={t} checked={values.visitType === t}
                onChange={() => { update('visitType', t as VisitType); setTouched((x) => ({ ...x, visitType: true })); setErrors((e) => ({ ...e, visitType: undefined })); }}
              />
              <span>{visitTypeLabels[t]}</span>
            </label>
          ))}
        </div>
        {errors.visitType && <p id={errorId('visitType')} className={s.error}>{errors.visitType}</p>}
      </fieldset>
      </div>

      <div className={s.step} data-step-active={step === 2 || !ready ? '' : undefined} hidden={ready && step !== 2} data-anim={animate ? '' : undefined}>
        <h3 className={s.stepTitle}>{STEPS[2]!.title}</h3>
      <div className={s.field} data-invalid={errors.message ? '' : undefined}>
        <label htmlFor={id('message')}>Message <span className={s.opt}>Optional</span></label>
        <textarea
          id={id('message')} name="message" rows={4} maxLength={LIMITS.messageMax + 100}
          value={values.message} onChange={(e) => update('message', e.target.value)} onBlur={() => blur('message')}
          aria-invalid={errors.message ? true : undefined} aria-describedby={describedBy('message', `${uid}-count`)}
        />
        <p id={`${uid}-count`} className={s.count} aria-live="off">
          {values.message.length} / {LIMITS.messageMax}
        </p>
        {errors.message && <p id={errorId('message')} className={s.error}>{errors.message}</p>}
      </div>

      <div className={s.consent} data-invalid={errors.consent ? '' : undefined}>
        <input
          id={id('consent')} type="checkbox" name="consent" checked={values.consent}
          onChange={(e) => { update('consent', e.target.checked); setTouched((x) => ({ ...x, consent: true })); setErrors((er) => ({ ...er, consent: validateField('consent', { ...values, consent: e.target.checked }) })); }}
          aria-invalid={errors.consent ? true : undefined} aria-describedby={describedBy('consent')}
        />
        <label htmlFor={id('consent')}>
          I understand this is a demonstration for a fictional property and that nothing I enter is sent or stored.
          Read the <a className="u-link" href="/privacy/">privacy notice</a>.
        </label>
        {errors.consent && <p id={errorId('consent')} className={s.error}>{errors.consent}</p>}
      </div>

      </div>

      <div className={s.submitRow}>
        {ready && step > 0 && <button type="button" className="btn btn--ghost" onClick={back}>Back</button>}
        {ready && step < STEPS.length - 1 ? (
          <button type="submit" className="btn btn--solid">Continue <span className="arrow" aria-hidden="true">→</span></button>
        ) : (
          <button type="submit" className="btn btn--solid" disabled={!ready}>
            Request a private viewing <span className="arrow" aria-hidden="true">→</span>
          </button>
        )}
        <noscript><p className="fine-print">The demonstration form needs JavaScript. Nothing is sent either way.</p></noscript>
      </div>
    </form>
  );
}
