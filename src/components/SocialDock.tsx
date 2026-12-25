import { Download, Mail, MapPin } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { InstagramIcon, YouTubeIcon } from './SocialIcons';

interface SocialDockProps {
  onBrochureClick: () => void;
}

/**
 * Floating vertical social & utility dock inspired by Techfest IIT Bombay.
 */
export function SocialDock({ onBrochureClick }: SocialDockProps) {
  return (
    <aside
      aria-label="Quick social and brochure links"
      className="fixed right-3 sm:right-5 top-1/2 -translate-y-1/2 z-30 hidden md:flex flex-col items-center gap-1.5 py-2.5 px-1.5 rounded-2xl bg-void/70 border border-parchment/15 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.6)]"
    >
      <a
        href={SITE_CONFIG.socials.instagram.url}
        target="_blank"
        rel="noopener noreferrer"
        title="Instagram (@advaya_geci)"
        aria-label="Official Instagram"
        className="w-9 h-9 rounded-xl flex items-center justify-center text-parchment-dim hover:text-parchment-bright hover:bg-crimson/40 transition-all"
      >
        <InstagramIcon className="w-4 h-4" />
      </a>

      <a
        href={SITE_CONFIG.socials.youtube.url}
        target="_blank"
        rel="noopener noreferrer"
        title="YouTube (ADVAYA GEC Idukki)"
        aria-label="Official YouTube"
        className="w-9 h-9 rounded-xl flex items-center justify-center text-parchment-dim hover:text-teal-mist hover:bg-teal-deep/50 transition-all"
      >
        <YouTubeIcon className="w-4 h-4" />
      </a>

      <span className="w-5 h-[1px] bg-parchment/15 my-0.5" aria-hidden="true" />

      <button
        type="button"
        onClick={onBrochureClick}
        title="Download Official Brochure"
        aria-label="Download Official Brochure"
        className="w-9 h-9 rounded-xl flex items-center justify-center text-parchment-dim hover:text-parchment-bright hover:bg-crimson/50 transition-all"
      >
        <Download className="w-4 h-4" />
      </button>

      <a
        href={SITE_CONFIG.mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        title="GEC Idukki on Google Maps"
        aria-label="Open Campus Map"
        className="w-9 h-9 rounded-xl flex items-center justify-center text-parchment-dim hover:text-teal-mist hover:bg-teal-deep/40 transition-all"
      >
        <MapPin className="w-4 h-4" />
      </a>

      <a
        href={`mailto:${SITE_CONFIG.contact.email}`}
        title="Email ADVAYA Team"
        aria-label="Email ADVAYA Team"
        className="w-9 h-9 rounded-xl flex items-center justify-center text-parchment-dim hover:text-parchment-bright hover:bg-parchment/15 transition-all"
      >
        <Mail className="w-4 h-4" />
      </a>
    </aside>
  );
}
