import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_SCRIPT_URL, NO, YES, submitRsvp, validateRsvp } from './rsvp.js';
import EnvelopeIntro from './EnvelopeIntro.jsx';
import InvitationArtwork from './InvitationArtwork.jsx';

const scriptUrl = import.meta.env.VITE_RSVP_SCRIPT_URL ?? DEFAULT_SCRIPT_URL;

function RsvpForm() {
  const [values, setValues] = useState({ name: '', attending: '', guests: '0', guestNames: '' });
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('idle');
  const formRef = useRef(null);
  const thanksRef = useRef(null);
  const sending = useRef(false);
  const coming = values.attending === YES;

  useEffect(() => {
    if (status === 'success') thanksRef.current?.focus();
  }, [status]);

  function update(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setError(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (sending.current) return;
    const validation = validateRsvp(values);
    if (validation) {
      setError(validation);
      const control = formRef.current.elements.namedItem(validation.field);
      if (control?.focus) control.focus();
      else formRef.current.querySelector('input[name="attending"]')?.focus();
      return;
    }
    sending.current = true;
    setStatus('sending');
    setError(null);
    try {
      await submitRsvp(values, scriptUrl);
      setStatus('success');
    } catch {
      setError({ message: "We couldn't confirm your RSVP. Please check your connection and try again. If this continues, contact the couple." });
      setStatus('idle');
    } finally {
      sending.current = false;
    }
  }

  return (
    <div className="rsvp-frame">
      <div className="rsvp-card">
        {status === 'success' ? (
          <div className="thanks" ref={thanksRef} tabIndex={-1} role="status">
            <p className="eyebrow">RSVP received</p>
            <h2>Thank you, {values.name.trim()}.</h2>
            <p>{coming ? "We can't wait to celebrate with you!" : "We'll miss you. Thank you for letting us know."}</p>
            {coming && <p>We've noted {Number(values.guests) + 1} {Number(values.guests) === 0 ? 'guest' : 'guests'} in your party.</p>}
          </div>
        ) : (
          <form onSubmit={handleSubmit} ref={formRef} noValidate aria-labelledby="rsvp-title" aria-busy={status === 'sending'}>
            <p className="eyebrow">Join our celebration</p>
            <h2 id="rsvp-title">RSVP</h2>
            <p className="form-intro">We'd love to know if you can make it.</p>
            <fieldset className="form-fields" disabled={status === 'sending'}>
              <div className="field">
                <label htmlFor="name">Your name <span aria-hidden="true">*</span></label>
                <input id="name" name="name" autoComplete="name" value={values.name} onChange={update} maxLength={120} required aria-invalid={error?.field === 'name'} aria-describedby={error?.field === 'name' ? 'form-error' : undefined} />
              </div>
              <fieldset className="attendance">
                <legend>Are you coming? <span aria-hidden="true">*</span></legend>
                {[YES, NO].map((option) => (
                  <label className={`choice ${values.attending === option ? 'selected' : ''}`} key={option}>
                    <input type="radio" name="attending" value={option} checked={values.attending === option} onChange={update} required aria-invalid={error?.field === 'attending'} aria-describedby={error?.field === 'attending' ? 'form-error' : undefined} />
                    <span>{option === YES ? 'Yes!' : option}</span>
                  </label>
                ))}
              </fieldset>
              <fieldset className="guest-fields" disabled={!coming}>
                <legend className="sr-only">Additional guests</legend>
                <div className="field">
                  <label htmlFor="guests">Number of additional guests</label>
                  <input id="guests" name="guests" type="number" inputMode="numeric" min="0" max="10" step="1" value={values.guests} onChange={update} aria-invalid={error?.field === 'guests'} aria-describedby="guest-help" />
                </div>
                <div className="field">
                  <label htmlFor="guestNames">Names of additional guests</label>
                  <textarea id="guestNames" name="guestNames" rows={3} maxLength={500} value={values.guestNames} onChange={update} required={coming && Number(values.guests) > 0} aria-invalid={error?.field === 'guestNames'} aria-describedby={error?.field === 'guestNames' ? 'form-error' : undefined} />
                </div>
              </fieldset>
              <button className="submit" type="submit">{status === 'sending' ? 'Sending your RSVP…' : 'RSVP now'}</button>
            </fieldset>
            <p id="form-error" className="form-error" role="alert">{error?.message}</p>
            <p className="sending-status sr-only" role="status">{status === 'sending' ? 'Saving your RSVP. Please wait.' : ''}</p>
          </form>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [opened, setOpened] = useState(false);
  const titleRef = useRef(null);
  const invitationCardRef = useRef(null);
  const finishOpening = useCallback(() => setOpened(true), []);

  useEffect(() => {
    if (opened) titleRef.current?.focus({ preventScroll: true });
  }, [opened]);

  return (
    <>
    {!opened && <EnvelopeIntro onOpen={finishOpening} targetCardRef={invitationCardRef} />}
    <main className="invitation" inert={!opened} aria-hidden={!opened}>
      <section className="hero" aria-labelledby="invitation-title">
        <h1 className="sr-only" id="invitation-title" ref={titleRef} tabIndex={-1}>Neha &amp; Sabarish — June 5, 2027. Backwater Ripples, Kumarakom, Kerala.</h1>
        <InvitationArtwork cardRef={invitationCardRef} />
        <div className="rsvp-button-band">
          <a className="rsvp-link" href="#rsvp">RSVP</a>
        </div>
      </section>
      <section className="rsvp-section" id="rsvp" aria-label="Wedding RSVP">
        <p className="sr-only">Please RSVP by December 30th.</p>
        <div className="rsvp-layout">
          <RsvpForm />
        </div>
 <footer>
  <span>Formal invite and details to follow</span>
  <span
    style={{
      fontSize: '10px',
      display: 'block',
      marginTop: '4px'
    }}
  >
    Designed by Nathan and Jacob Anil
  </span>
</footer>
      </section>
    </main>
    </>
  );
}
