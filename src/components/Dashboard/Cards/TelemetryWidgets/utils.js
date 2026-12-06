export const toNum = (v, fallback = null) => {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "" && !Number.isNaN(Number(v))) {
    return Number(v);
  }
  return fallback;
};

export const clamp = (val, min, max) => Math.min(max, Math.max(min, val));

export const formatNum = (val, decimals = 1) => {
  if (val === null || val === undefined) return "--";
  return Number.isInteger(val) ? String(val) : val.toFixed(decimals);
};
