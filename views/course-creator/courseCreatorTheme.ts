import { FUTURE_CAMPUS_TEMPLATE_STANDARD } from '../../future-campus-designer/templateStandard';

export const COURSE_CREATOR_WIDTHS = {
  wide: FUTURE_CAMPUS_TEMPLATE_STANDARD.layout.widths.learningMapMaxPx,
  content: FUTURE_CAMPUS_TEMPLATE_STANDARD.layout.widths.detailContentMaxPx,
  header: FUTURE_CAMPUS_TEMPLATE_STANDARD.layout.widths.learningMapMaxPx,
};

export const COURSE_CREATOR_THEME = {
  pageClass: 'future-campus-designer-module min-h-screen flex flex-col font-body text-steam-dark',
  heroCard: 'bg-white rounded-[2.5rem] border-4 border-steam-dark shadow-cartoon',
  panelCard: 'bg-white rounded-[2rem] border-4 border-steam-dark shadow-cartoon',
  softCard: 'bg-white rounded-3xl border-2 border-steam-dark/15 shadow-cartoon-sm',
  mutedCard: 'rounded-3xl border-2 border-steam-dark/10 bg-paper-bg/70 shadow-cartoon-sm',
  tag: 'inline-flex items-center gap-2 rounded-full border-2 border-steam-dark bg-white px-4 py-2 text-xs font-black text-steam-dark shadow-cartoon-sm',
  primaryButton:
    'inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-steam-dark bg-steam-yellow px-6 py-3 text-sm font-black text-steam-dark shadow-cartoon transition-all hover:-translate-y-0.5 hover:shadow-cartoon-hover',
  secondaryButton:
    'inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-steam-dark bg-white px-6 py-3 text-sm font-bold text-steam-dark shadow-cartoon-sm transition-all hover:bg-paper-bg',
  ghostButton:
    'inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-steam-dark/10 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-paper-bg',
  input:
    'w-full rounded-2xl border-2 border-steam-dark/10 bg-white px-4 py-3 text-steam-dark placeholder:text-gray-400 outline-none transition-colors focus:border-steam-blue focus:ring-0',
  textarea:
    'w-full rounded-2xl border-2 border-steam-dark/10 bg-white px-4 py-3 text-steam-dark placeholder:text-gray-400 outline-none transition-colors focus:border-steam-blue focus:ring-0 resize-y',
  select:
    'w-full rounded-2xl border-2 border-steam-dark/10 bg-white px-4 py-3 text-steam-dark outline-none transition-colors focus:border-steam-blue focus:ring-0',
  fieldLabel: 'text-sm font-black text-steam-dark',
  sectionTitle: 'font-display font-black text-2xl md:text-3xl text-steam-dark',
  sectionDesc: 'text-sm md:text-base font-medium text-gray-600',
  helperText: 'text-xs font-semibold text-gray-500',
};
