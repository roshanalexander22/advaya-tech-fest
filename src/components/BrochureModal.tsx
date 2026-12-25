import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BellRing, CheckCircle2, X } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';

interface BrochureModalProps {
  open: boolean;
  onClose: () => void;
}

const STORAGE_KEY = 'advaya27_brochure_notify_email';

export function BrochureModal({ open, onClose }: BrochureModalProps) {
  const [email, setEmail] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const existing = localStorage.getItem(STORAGE_KEY);
      if (existing) {
        setEmail(existing);
        setSaved(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      localStorage.setItem(STORAGE_KEY, email.trim());
    } catch {
      // Ignore storage errors
    }
    setSaved(true);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="brochure-modal-title"
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-void/85 backdrop-blur-lg p-4"
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 10 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative rounded-2xl border border-teal-arcane/40 bg-void-elevated shadow-[0_0_80px_rgba(220,38,38,0.28)] max-w-lg w-full p-6 sm:p-8 flex flex-col gap-6 corner-brackets"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-teal-arcane">
                  Transmission // Brochure
                </span>
                <h3
                  id="brochure-modal-title"
                  className="font-display font-black uppercase text-4xl text-parchment-bright leading-none"
                >
                  Releasing Soon
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close brochure dialog"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-parchment/25 bg-void text-parchment hover:border-crimson-glow hover:text-crimson-ember transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="font-body text-sm sm:text-[15px] text-parchment-dim leading-relaxed">
              The official {SITE_CONFIG.festName} PDF brochure — covering rulebooks, workshop
              tracks, prize pools, and sponsorships — is being sealed by the GEC Idukki team. Enter
              your email for a priority alert the moment it launches.
            </p>

            {saved ? (
              <div className="rounded-xl bg-teal-deep/25 border border-teal-arcane/50 p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-teal-arcane shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-col gap-1">
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-teal-mist">
                    Signal Locked
                  </p>
                  <p className="font-body text-sm text-parchment">
                    Saved locally for <span className="font-mono text-xs text-teal-mist">{email}</span>.
                    Follow{' '}
                    <a
                      href={SITE_CONFIG.socials.instagram.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-crimson-ember underline font-semibold"
                    >
                      {SITE_CONFIG.socials.instagram.handle}
                    </a>{' '}
                    for real-time drop updates.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-parchment-dim">
                    Email Address
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@college.ac.in"
                    className="w-full px-4 py-3 rounded-lg bg-void border border-parchment/25 text-parchment font-body text-sm sm:text-base placeholder:text-parchment-muted focus:outline-none focus:border-teal-arcane focus:ring-1 focus:ring-teal-arcane"
                  />
                </label>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-crimson-deep via-crimson to-crimson-bright border border-crimson-ember/70 text-parchment-bright font-mono text-xs font-semibold uppercase tracking-[0.14em] shadow-[0_0_24px_rgba(220,38,38,0.35)] hover:border-teal-arcane transition-all"
                >
                  <BellRing className="w-4 h-4 text-teal-mist" aria-hidden="true" />
                  <span>Notify Me on Release</span>
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
