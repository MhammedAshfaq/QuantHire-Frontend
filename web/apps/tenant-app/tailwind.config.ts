import type { Config } from 'tailwindcss';
import { coeTailwindPreset } from '@coe/config/tailwind';

const config: Config = {
  presets: [coeTailwindPreset],
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './features/**/*.{ts,tsx}',
    '../../packages/ui/components/**/*.{ts,tsx}',
  ],
};

export default config;