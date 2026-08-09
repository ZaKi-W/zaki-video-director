import type {CSSProperties} from 'react';
import type {
  CardSurfaceStyle,
  LiquidGlassBackground,
} from '../core/scene-types';

export type CardSurfaceTheme = {
  canvas: string;
  tone: 'light';
  text: string;
  mutedText: string;
  accent: string;
  card: CSSProperties;
  strongCard: CSSProperties;
  alternateCard: CSSProperties;
};

const lightCard: CSSProperties = {
  background:
    'linear-gradient(145deg, rgba(255,255,255,.48), rgba(255,255,255,.20))',
  border: '1px solid rgba(255,255,255,.62)',
  boxShadow:
    '0 26px 70px rgba(62,72,120,.16), inset 0 1px 0 rgba(255,255,255,.92), inset 1px 0 0 rgba(255,255,255,.32), inset 0 -1px 0 rgba(39,47,82,.10)',
  backdropFilter: 'blur(32px) saturate(1.5)',
  WebkitBackdropFilter: 'blur(32px) saturate(1.5)',
};

const backgrounds: Record<
  LiquidGlassBackground,
  Omit<CardSurfaceTheme, 'card' | 'strongCard' | 'alternateCard'>
> = {
  'aurora-light': {
    tone: 'light',
    text: '#101116',
    mutedText: 'rgba(19,22,33,.68)',
    accent: '#4B57C8',
    canvas:
      'radial-gradient(circle at 12% 18%, rgba(92,213,255,.96) 0 12%, transparent 35%), radial-gradient(circle at 88% 14%, rgba(255,159,203,.90) 0 9%, transparent 31%), radial-gradient(circle at 73% 86%, rgba(130,105,255,.90) 0 13%, transparent 36%), radial-gradient(circle at 27% 88%, rgba(255,220,139,.88) 0 11%, transparent 34%), linear-gradient(145deg, #E9F4FF 0%, #D9DDFF 48%, #F9E9F2 100%)',
  },
  'ice-light': {
    tone: 'light',
    text: '#10151A',
    mutedText: 'rgba(24,38,50,.66)',
    accent: '#226DA8',
    canvas:
      'radial-gradient(circle at 14% 16%, rgba(108,205,255,.72) 0 9%, transparent 31%), radial-gradient(circle at 86% 82%, rgba(143,177,211,.45) 0 12%, transparent 35%), linear-gradient(145deg, #F7FBFE 0%, #DCEAF4 50%, #C8D7E4 100%)',
  },
  'titanium-light': {
    tone: 'light',
    text: '#111514',
    mutedText: 'rgba(40,48,48,.66)',
    accent: '#486C86',
    canvas:
      'radial-gradient(circle at 18% 20%, rgba(255,255,255,.94) 0 10%, transparent 34%), radial-gradient(circle at 82% 78%, rgba(119,142,160,.38) 0 13%, transparent 36%), linear-gradient(145deg, #ECEEEB 0%, #D4D7D6 51%, #AFB8BF 100%)',
  },
};

const denser = (base: CSSProperties): CSSProperties => ({
  ...base,
  background:
    'linear-gradient(145deg, rgba(255,255,255,.62), rgba(255,255,255,.28))',
});

const alternate = (base: CSSProperties): CSSProperties => ({
  ...base,
  background:
    'linear-gradient(145deg, rgba(224,239,255,.52), rgba(255,255,255,.18))',
});

export const resolveCardSurfaceTheme = (
  style: CardSurfaceStyle,
  background: LiquidGlassBackground,
): CardSurfaceTheme | null => {
  if (style !== 'liquid-glass') return null;
  const environment = backgrounds[background];
  const base = lightCard;
  return {
    ...environment,
    card: base,
    strongCard: denser(base),
    alternateCard: alternate(base),
  };
};
