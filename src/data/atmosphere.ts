export type TimeOfDay = 'morning' | 'noon' | 'sunset' | 'night';
export type WeatherMode = 'clear' | 'overcast' | 'rain';

export interface AtmospherePreset {
  label: string;
  sunPos: [number, number, number];
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  interiorLampIntensity: number;
  skyTint: string;
  bgInterior: string;
  fogColor: string;
  exposure: number;
}

export const TIME_PRESETS: Record<TimeOfDay, AtmospherePreset> = {
  morning: {
    label: 'Morning',
    sunPos: [16, 8, -10],
    sunColor: '#ffe4bd',
    sunIntensity: 1.75,
    hemiSky: '#dce8fa',
    hemiGround: '#594838',
    hemiIntensity: 0.48,
    interiorLampIntensity: 1.2,
    skyTint: '#ffe8d6',
    bgInterior: '#89a3be',
    fogColor: '#d9d5ce',
    exposure: 0.94,
  },
  noon: {
    label: 'Noon',
    sunPos: [4, 22, 8],
    sunColor: '#fff8ec',
    sunIntensity: 2.0,
    hemiSky: '#e8f1fc',
    hemiGround: '#695b4b',
    hemiIntensity: 0.58,
    interiorLampIntensity: 0.6,
    skyTint: '#ffffff',
    bgInterior: '#9ab9d9',
    fogColor: '#dfe6ee',
    exposure: 0.96,
  },
  sunset: {
    label: 'Sunset',
    sunPos: [-15, 10, 11],
    sunColor: '#ffc480',
    sunIntensity: 1.85,
    hemiSky: '#f6d8b4',
    hemiGround: '#3d2e21',
    hemiIntensity: 0.36,
    interiorLampIntensity: 3.1,
    skyTint: '#f6d6be',
    bgInterior: '#1b1d28',
    fogColor: '#bfa494',
    exposure: 0.88,
  },
  night: {
    label: 'Night',
    sunPos: [-10, 14, -12],
    sunColor: '#7a98cc',
    sunIntensity: 0.45,
    hemiSky: '#23304c',
    hemiGround: '#1a1512',
    hemiIntensity: 0.24,
    interiorLampIntensity: 5.4,
    skyTint: '#2a3856',
    bgInterior: '#0b0e18',
    fogColor: '#121726',
    exposure: 0.86,
  },
};

export interface WeatherModifier {
  label: string;
  sunMultiplier: number;
  hemiMultiplier: number;
  lampBoost: number;
  skyMixColor: string;
  skyMixAmount: number;
  fogNear: number;
  fogFar: number;
  showRain: boolean;
}

export const WEATHER_MODIFIERS: Record<WeatherMode, WeatherModifier> = {
  clear: {
    label: 'Clear',
    sunMultiplier: 1.0,
    hemiMultiplier: 1.0,
    lampBoost: 1.0,
    skyMixColor: '#ffffff',
    skyMixAmount: 0,
    fogNear: 45,
    fogFar: 110,
    showRain: false,
  },
  overcast: {
    label: 'Overcast',
    sunMultiplier: 0.35,
    hemiMultiplier: 0.85,
    lampBoost: 1.45,
    skyMixColor: '#98a3b0',
    skyMixAmount: 0.45,
    fogNear: 18,
    fogFar: 55,
    showRain: false,
  },
  rain: {
    label: 'Rain',
    sunMultiplier: 0.22,
    hemiMultiplier: 0.68,
    lampBoost: 1.85,
    skyMixColor: '#566475',
    skyMixAmount: 0.62,
    fogNear: 14,
    fogFar: 44,
    showRain: true,
  },
};
