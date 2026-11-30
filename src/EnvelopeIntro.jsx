import { useEffect, useRef, useState } from 'react';
import palmRight from './assets/envelope/palm-upper-right.webp';
import palmLeft from './assets/envelope/palm-lower-left.webp';
import seal from './assets/envelope/gold-palm-seal.webp';
import invitationCard from '../wedding-site (1)/img/invite-card.png';
import './envelope.css';

// Let the letter finish emerging before transferring it to the real card.
const CARD_EMERGED_AT = 2500;
const TRANSFER_DURATION = 1000;

export default function EnvelopeIntro({ onOpen, targetCardRef }) {
  const [opening, setOpening] = useState(false);
  const [flight, setFlight] = useState(null);
  const letterRef = useRef(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, []);

  useEffect(() => {
    if (!opening) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const transferCard = () => {
      const source = letterRef.current?.getBoundingClientRect();
      const target = targetCardRef.current;
      let destination = target?.getBoundingClientRect();
      if (!source?.width || !source.height || !destination?.width || !destination.height) {
        onOpen();
        return;
      }

      // The mobile card follows the photographs. Position it behind the fixed
      // intro before revealing the page, so the card never flies below the fold.
      if (destination.top < 24 || destination.bottom > window.innerHeight - 24) {
        const inset = Math.max(24, (window.innerHeight - destination.height) / 2);
        window.scrollTo({ top: Math.max(0, window.scrollY + destination.top - inset), behavior: 'instant' });
        destination = target.getBoundingClientRect();
      }
      setFlight({ source, destination });
    };
    const timer = window.setTimeout(reducedMotion ? onOpen : transferCard, reducedMotion ? 180 : CARD_EMERGED_AT);
    return () => window.clearTimeout(timer);
  }, [opening, onOpen, targetCardRef]);

  useEffect(() => {
    if (!flight) return;
    const timer = window.setTimeout(onOpen, TRANSFER_DURATION);
    // If the viewport changes mid-flight, reveal the responsive destination
    // immediately instead of landing at stale coordinates.
    window.addEventListener('resize', onOpen);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', onOpen);
    };
  }, [flight, onOpen]);

  return (
    <>
    <section className={`envelope-intro${opening ? ' is-opening' : ''}${flight ? ' is-transferring' : ''}`} aria-label="Open your wedding invitation">
      <div className="envelope-composition" aria-hidden="true">
        <div className="envelope-object">
          <div className="envelope-back" />
          <div className="envelope-lining" />
          <div className="envelope-letter">
            <img ref={letterRef} src={invitationCard} width="1200" height="1800" alt="" />
          </div>
          <svg className="envelope-pocket" viewBox="0 0 980 695" preserveAspectRatio="none">
            <defs>
              <linearGradient id="pocket-left" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#923b42" /><stop offset="1" stopColor="#7f3037" />
              </linearGradient>
              <linearGradient id="pocket-right" x1="1" y1="0" x2="0" y2="1">
                <stop stopColor="#8a363e" /><stop offset="1" stopColor="#772c33" />
              </linearGradient>
              <linearGradient id="pocket-bottom" x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="#89363d" /><stop offset=".75" stopColor="#833138" /><stop offset="1" stopColor="#732932" />
              </linearGradient>
            </defs>
            <path d="M0 0 L510 355 L0 695 Z" fill="url(#pocket-left)" />
            <path d="M980 0 L470 355 L980 695 Z" fill="url(#pocket-right)" />
            <path d="M0 618 L490 270 L980 618 L980 695 L0 695 Z" fill="url(#pocket-bottom)" />
          </svg>
          <div className="envelope-flap">
            <svg className="flap-face flap-front" viewBox="0 0 980 440" preserveAspectRatio="none">
              <defs>
                <linearGradient id="flap-red" x1="0" y1="0" x2="0" y2="1">
                  <stop stopColor="#89313b" /><stop offset=".12" stopColor="#9c414b" /><stop offset=".32" stopColor="#91363f" /><stop offset="1" stopColor="#813038" />
                </linearGradient>
              </defs>
              <path d="M0 0 H980 V45 Q980 115 917 162 L516 429 Q490 447 464 429 L63 162 Q0 115 0 45 Z" fill="url(#flap-red)" />
            </svg>
            <svg className="flap-face flap-inside" viewBox="0 0 980 440" preserveAspectRatio="none">
              <defs>
                <linearGradient id="flap-inner" x1="0" y1="0" x2="0" y2="1">
                  <stop stopColor="#67232e" /><stop offset="1" stopColor="#a04a51" />
                </linearGradient>
              </defs>
              <path d="M0 0 H980 V45 Q980 115 917 162 L516 429 Q490 447 464 429 L63 162 Q0 115 0 45 Z" fill="url(#flap-inner)" />
            </svg>
          </div>
          <img className="envelope-seal" src={seal} width="640" height="640" alt="" fetchPriority="high" />
          <span className="envelope-script">Click to Open</span>
        </div>
        <img className="envelope-foliage foliage-upper-right" src={palmRight} width="1536" height="1024" alt="" fetchPriority="high" />
        <img className="envelope-foliage foliage-lower-left" src={palmLeft} width="1254" height="1254" alt="" fetchPriority="high" />
      </div>
      <button className="envelope-trigger" onClick={() => setOpening(true)} disabled={opening} aria-label="Open Neha and Sabarish's wedding invitation">
        <span className="sr-only">Open the invitation</span>
      </button>
      <p className="sr-only" role="status">{opening ? 'Opening your invitation…' : ''}</p>
    </section>
    {flight && (
      <img
        className="invitation-card-flight"
        src={invitationCard}
        width="1200"
        height="1800"
        alt=""
        aria-hidden="true"
        style={{
          width: flight.destination.width,
          height: flight.destination.height,
          '--card-start-x': `${flight.source.left}px`,
          '--card-start-y': `${flight.source.top}px`,
          '--card-start-scale-x': flight.source.width / flight.destination.width,
          '--card-start-scale-y': flight.source.height / flight.destination.height,
          '--card-end-x': `${flight.destination.left}px`,
          '--card-end-y': `${flight.destination.top}px`,
          '--card-flight-duration': `${TRANSFER_DURATION}ms`,
        }}
      />
    )}
    </>
  );
}
