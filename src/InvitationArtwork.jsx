import invitationCard from '../wedding-site (1)/img/invite-card.png';
import originalEnvelope from '../wedding-site (1)/img/invite-envelope.jpg';
import couplePhoto from '../wedding-site (1)/img/couple-polaroid.jpg';
import palm from './assets/envelope/palm-lower-left.webp';
import seal from './assets/envelope/gold-palm-seal.webp';
import flowersLeft from './assets/invitation/flowers-left-v2.webp';
import flowersRight from './assets/invitation/flowers-right-v2.webp';

export default function InvitationArtwork({ cardRef }) {
  return (
    <div className="invitation-artwork-shell">
      <div className="invitation-palm-field" aria-hidden="true">
        <img className="invitation-palm" src={palm} width="1254" height="1254" alt="" />
      </div>
      <img className="invitation-edge-flowers invitation-edge-flowers-left" src={flowersLeft} width="1024" height="1536" alt="" aria-hidden="true" />
      <div className="invitation-artwork">
      <svg className="invitation-keepsake" viewBox="0 0 1000 1100" role="img" aria-labelledby="keepsake-title">
        <title id="keepsake-title">Neha and Sabarish's original photograph and a Kerala resort photograph tucked into a burgundy envelope, with palms and white jasmine.</title>
        <defs>
          <linearGradient id="keepsake-paper" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#fdfbf4" /><stop offset="1" stopColor="#e9e4d6" />
          </linearGradient>
          <linearGradient id="keepsake-wine" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#a74650" /><stop offset="1" stopColor="#7c2f3e" />
          </linearGradient>
          <linearGradient id="keepsake-front" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#9a3d48" /><stop offset="1" stopColor="#702936" />
          </linearGradient>
          <pattern id="keepsake-linen" width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M0 0H5M0 0V5" fill="none" stroke="#f7c7bd" strokeOpacity=".12" strokeWidth=".7" />
          </pattern>
          <filter id="keepsake-shadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#392c27" floodOpacity=".15" />
          </filter>
        </defs>

        <g filter="url(#keepsake-shadow)">
          <path d="M180 430L535 115Q570 85 605 115L960 430V1000H180Z" fill="url(#keepsake-wine)" />
          <path d="M180 430L535 115Q570 85 605 115L960 430V1000H180Z" fill="url(#keepsake-linen)" />
          <path d="M220 430L545 170Q570 148 595 170L920 430V940H220Z" fill="url(#keepsake-paper)" />
        </g>

        <g transform="rotate(-7 405 560)" filter="url(#keepsake-shadow)">
          <rect x="235" y="340" width="350" height="440" fill="#fffef9" />
          {/* Crop the existing resort photograph in SVG; preserve the original source pixels. */}
          <svg x="255" y="360" width="310" height="360" viewBox="530 455 240 390" preserveAspectRatio="xMidYMid slice" overflow="hidden">
            <image href={originalEnvelope} width="1264" height="1536" />
          </svg>
        </g>
        <image href={couplePhoto} x="550" y="290" width="360" height="440" transform="rotate(5 730 510)" filter="url(#keepsake-shadow)" />

        <path d="M180 430L570 715L960 430V1000H180Z" fill="url(#keepsake-wine)" />
        <path d="M180 1000L570 690L960 1000Z" fill="url(#keepsake-front)" />
        <path d="M180 430L570 715L960 430V1000H180Z" fill="url(#keepsake-linen)" />
        <path d="M180 1000L570 690L960 1000" stroke="#551e2a" strokeOpacity=".2" strokeWidth="2" fill="none" />
        <image href={seal} x="455" y="590" width="250" height="250" />
      </svg>
      <div className="invitation-card-frame">
        <img ref={cardRef} className="invitation-card" src={invitationCard} width="1200" height="1800" alt="Save the date. Neha & Sabarish, June 5, 2027, Backwater Ripples, Kumarakom, Kerala." />
      </div>
      </div>
      <img className="invitation-edge-flowers invitation-edge-flowers-right" src={flowersRight} width="1024" height="1280" alt="" aria-hidden="true" />
    </div>
  );
}
