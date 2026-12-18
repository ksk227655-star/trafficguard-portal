import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '..', 'uploads');

const escapeXml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const buildDashcamSvg = ({ title, plate, timestamp, intersection, cameraId, signalState, speedText }) => {
  const safeTitle = escapeXml(title.toUpperCase());
  const safePlate = escapeXml(plate);
  const safeTimestamp = escapeXml(timestamp);
  const safeIntersection = escapeXml(intersection);
  const safeCameraId = escapeXml(cameraId);
  const safeSpeedText = escapeXml(speedText);
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1E293B"/>
      <stop offset="60%" stop-color="#334155"/>
      <stop offset="100%" stop-color="#475569"/>
    </linearGradient>
    <linearGradient id="road" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1F242D"/>
      <stop offset="100%" stop-color="#111419"/>
    </linearGradient>
  </defs>
  <rect width="960" height="290" fill="url(#sky)"/>
  <rect y="290" width="960" height="250" fill="url(#road)"/>
  <!-- Buildings / urban skyline -->
  <rect x="40" y="120" width="110" height="170" fill="#172030"/>
  <rect x="170" y="90" width="140" height="200" fill="#1C283B"/>
  <rect x="650" y="105" width="130" height="185" fill="#182233"/>
  <rect x="800" y="135" width="120" height="155" fill="#1E293B"/>
  <!-- Road markings -->
  <polygon points="440,290 520,290 660,540 300,540" fill="#262C36"/>
  <line x1="480" y1="315" x2="480" y2="360" stroke="#F59E0B" stroke-width="5"/>
  <line x1="480" y1="395" x2="480" y2="455" stroke="#F59E0B" stroke-width="6"/>
  <line x1="480" y1="485" x2="480" y2="540" stroke="#F59E0B" stroke-width="7"/>
  <!-- Stop line -->
  <rect x="240" y="340" width="480" height="10" fill="#E2E8F0" opacity="0.85"/>
  <!-- Traffic signal pole -->
  <rect x="700" y="80" width="10" height="210" fill="#0F172A"/>
  <rect x="684" y="85" width="42" height="92" rx="6" fill="#0B1120" stroke="#334155" stroke-width="2"/>
  <circle cx="705" cy="108" r="10" fill="${signalState === 'RED' ? '#EF4444' : '#3F1D1D'}"/>
  <circle cx="705" cy="132" r="10" fill="${signalState === 'AMBER' ? '#F59E0B' : '#3B2F13'}"/>
  <circle cx="705" cy="156" r="10" fill="${signalState === 'GREEN' ? '#10B981' : '#133024'}"/>
  <!-- Vehicle silhouette -->
  <g transform="translate(345, 315)">
    <rect x="18" y="25" width="234" height="72" rx="14" fill="#334155" stroke="#94A3B8" stroke-width="2"/>
    <path d="M52,26 L88,-4 L182,-4 L218,26 Z" fill="#1E293B" stroke="#94A3B8" stroke-width="2"/>
    <rect x="85" y="65" width="100" height="24" rx="4" fill="#F8FAFC" stroke="#0F172A" stroke-width="2"/>
    <text x="135" y="82" text-anchor="middle" font-family="monospace" font-size="14" font-weight="bold" fill="#0F172A">${safePlate}</text>
    <circle cx="46" cy="54" r="9" fill="#FCA5A5"/>
    <circle cx="224" cy="54" r="9" fill="#FCA5A5"/>
    <rect x="30" y="94" width="34" height="16" rx="4" fill="#090D16"/>
    <rect x="206" y="94" width="34" height="16" rx="4" fill="#090D16"/>
  </g>
  <!-- Detection box -->
  <rect x="340" y="298" width="280" height="132" fill="none" stroke="#F59E0B" stroke-width="2" stroke-dasharray="8 4"/>
  <rect x="340" y="276" width="190" height="22" fill="#F59E0B"/>
  <text x="348" y="291" font-family="monospace" font-size="12" font-weight="bold" fill="#0F172A">VEHICLE DETECTED: ${safePlate}</text>
  <!-- HUD Top Bar -->
  <rect width="960" height="44" fill="#090D16" fill-opacity="0.82"/>
  <text x="20" y="27" font-family="monospace" font-size="13" fill="#E2E8F0">${safeCameraId} | ${safeIntersection}</text>
  <text x="940" y="27" text-anchor="end" font-family="monospace" font-size="13" fill="#38BDF8">${safeTimestamp}</text>
  <!-- HUD Bottom Bar -->
  <rect y="502" width="960" height="38" fill="#090D16" fill-opacity="0.85"/>
  <text x="20" y="526" font-family="monospace" font-size="12" fill="#FBBF24">EVENT: ${safeTitle}</text>
  <text x="940" y="526" text-anchor="end" font-family="monospace" font-size="12" fill="#CBD5E1">${safeSpeedText}</text>
</svg>`;
};

export const ensureSampleEvidenceFiles = () => {
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const samples = [
    {
      filename: 'sample-redlight-mh12ab4821.svg',
      originalName: 'dashcam_5th_ave_redlight.svg',
      title: 'Red Light Signal Violation',
      plate: 'MH12AB4821',
      timestamp: '2026-12-15 08:42:19 IST',
      intersection: '5th Ave & Market St Junction',
      cameraId: 'CAM-CMD-04',
      signalState: 'RED',
      speedText: 'EST SPEED: 54 KM/H | SIGNAL: RED (3.2s)'
    },
    {
      filename: 'sample-speeding-ka05mn9012.svg',
      originalName: 'north_corridor_radar_capture.svg',
      title: 'Excessive Speeding (School Zone)',
      plate: 'KA05MN9012',
      timestamp: '2026-12-16 14:15:07 IST',
      intersection: 'North Ring Rd Mile 12',
      cameraId: 'RADAR-NCZ-11',
      signalState: 'GREEN',
      speedText: 'MEASURED: 86 KM/H (LIMIT: 50 KM/H)'
    },
    {
      filename: 'sample-crosswalk-dl3cab1920.svg',
      originalName: 'harbor_crosswalk_obstruction.svg',
      title: 'Crosswalk & Lane Obstruction',
      plate: 'DL3CAB1920',
      timestamp: '2026-12-17 17:08:51 IST',
      intersection: 'Harbor Plaza Pedestrian Crossing',
      cameraId: 'CCTV-SHP-02',
      signalState: 'RED',
      speedText: 'STATIONARY IN CROSSWALK: 4m 12s'
    },
    {
      filename: 'sample-wrongway-tn09zx3341.svg',
      originalName: 'techpark_oneway_violation.svg',
      title: 'Wrong-Way Driving',
      plate: 'TN09ZX3341',
      timestamp: '2026-12-18 07:12:44 IST',
      intersection: 'Tech Park Parkway One-Way Exit',
      cameraId: 'CAM-NCZ-09',
      signalState: 'AMBER',
      speedText: 'DIRECTION: CONTRAFLOW | SPEED: 48 KM/H'
    }
  ];

  const created = {};
  for (const s of samples) {
    const filePath = path.join(uploadsDir, s.filename);
    const svgContent = buildDashcamSvg(s);
    fs.writeFileSync(filePath, svgContent, 'utf8');
    created[s.filename] = {
      url: `/uploads/${s.filename}`,
      filename: s.filename,
      originalName: s.originalName,
      mimeType: 'image/svg+xml',
      mediaType: 'image',
      size: Buffer.byteLength(svgContent, 'utf8')
    };
  }

  return created;
};
