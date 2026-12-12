/**
 * Units. The app stores everything in millilitres and grams; this module only
 * decides how those numbers are shown and how typed input is converted back.
 */

const KEY = 'nfa_unit_system';

export function getUnitSystem() {
  return localStorage.getItem(KEY) === 'imperial' ? 'imperial' : 'metric';
}

export function setUnitSystem(system) {
  localStorage.setItem(KEY, system === 'imperial' ? 'imperial' : 'metric');
}

export function volumeUnit() {
  return getUnitSystem() === 'imperial' ? 'fl oz' : 'ml';
}

/** 1 US fl oz = 29.5735 ml */
const ML_PER_OZ = 29.5735;

export function formatVolume(ml, { decimals = 0 } = {}) {
  if (typeof ml !== 'number' || !Number.isFinite(ml)) return '—';
  if (getUnitSystem() === 'imperial') {
    const oz = ml / ML_PER_OZ;
    return `${oz.toLocaleString(undefined, { maximumFractionDigits: decimals || 1, minimumFractionDigits: 0 })} fl oz`;
  }
  return `${Math.round(ml).toLocaleString('en-IN')} ml`;
}

/** Converts a number typed in the current unit system back to millilitres. */
export function toMillilitres(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return getUnitSystem() === 'imperial' ? Math.round(n * ML_PER_OZ) : Math.round(n);
}

export function inputPlaceholder() {
  return getUnitSystem() === 'imperial' ? 'Amount in fl oz' : 'Amount in ml';
}

export function inputMax() {
  return getUnitSystem() === 'imperial' ? 68 : 2000;
}

export function inputStep() {
  return getUnitSystem() === 'imperial' ? 1 : 10;
}
