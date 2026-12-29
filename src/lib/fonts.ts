import type { FontPresetId } from '../types';

export interface FontPreset {
  id: FontPresetId;
  label: string;
  description: string;
  displayFont: string;
  bodyFont: string;
}

export const FONT_PRESETS: FontPreset[] = [
  {
    id: 'ibm',
    label: 'خط ثمانية (Thmanyah Sans — المعتمد)',
    description: 'الخط الرسمي المعتمد لمتجر أفلابن بجميع أوزانه (خفيف، عادي، متوسط، عريض، ثقيل)',
    displayFont: 'Thmanyah Sans',
    bodyFont: 'Thmanyah Sans',
  },
];

export function applyFontPreset(_presetId: FontPresetId): void {
  document.documentElement.style.setProperty('--font-primary', '"Thmanyah Sans"');
}
