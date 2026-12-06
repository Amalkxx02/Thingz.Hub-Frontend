// Backend enums from Thingz.Hub-Backend/app/module/things/schemas.py & devices/schemas.py
export const THING_TYPE = {
  SENSOR: 0,
  ACTUATOR: 1,
  HYBRID: 2,
};

export const DATA_TYPE = {
  INT: 0,
  FLOAT: 1,
  BOOL: 2,
  VECTOR3: 3,
  STRING: 4,
  DICT: 5,
};

export const DEVICE_TYPE = {
  HUB: 0,
  NODE: 1,
};

export const CARD_TYPE_META = {
  level: {
    id: "level",
    label: "Level",
    defaultUnit: "%",
    min: 0,
    max: 100,
    accent: "cyan",
  },
  noise: {
    id: "noise",
    label: "Noise Level",
    defaultUnit: "dB",
    min: 20,
    max: 120,
    accent: "violet",
  },
  bar: {
    id: "bar",
    label: "Bar",
    defaultUnit: "%",
    min: 0,
    max: 100,
    accent: "sky",
  },
  gauge: {
    id: "gauge",
    label: "Gauge",
    defaultUnit: "",
    min: 0,
    max: 100,
    accent: "indigo",
  },
  bool: {
    id: "bool",
    label: "Bool",
    defaultUnit: "",
    min: 0,
    max: 1,
    accent: "emerald",
  },
  lux: {
    id: "lux",
    label: "Lux",
    defaultUnit: "lux",
    min: 0,
    max: 2000,
    accent: "amber",
  },
  vector3: {
    id: "vector3",
    label: "Vector3",
    defaultUnit: "m/s²",
    min: -20,
    max: 20,
    accent: "violet",
  },
  simple: {
    id: "simple",
    label: "Simple",
    defaultUnit: "",
    min: 0,
    max: 100,
    accent: "slate",
  },
};

const LEGACY_TYPE_MAP = {
  water_level: "level",
  sound: "noise",
  humidity: "bar",
  battery: "bar",
  flow: "bar",
  soil: "bar",
  power: "bar",
  actuator_slider: "bar",
  pressure: "gauge",
  temperature: "gauge",
  air_quality: "gauge",
  motion: "bool",
  contact: "bool",
  actuator_switch: "bool",
  light: "lux",
  location: "simple",
  string_status: "simple",
  dict_telemetry: "simple",
  generic_sensor: "simple",
  rgb: "simple",
};

const KEYWORD_RULES = [
  { type: "level", keywords: ["water", "oil", "fuel", "tank", "level", "reservoir", "depth", "liquid", "ultrasonic"] },
  { type: "noise", keywords: ["sound", "noise", "mic", "audio", "decibel", "db"] },
  { type: "lux", keywords: ["light", "lux", "ldr", "bh1750", "illuminance", "brightness", "uv", "solar"] },
  { type: "gauge", keywords: ["pressure", "baro", "bmp", "bme", "hpa", "kpa", "psi", "mbar", "temp", "temperature", "therm", "aqi", "co2", "air_quality"] },
  { type: "bar", keywords: ["humid", "humidity", "rh", "battery", "batt", "soc", "charge", "soil", "moisture", "flow", "speed", "rpm", "power", "watt", "energy"] },
  { type: "bool", keywords: ["motion", "pir", "presence", "door", "window", "contact", "reed", "lock", "switch", "relay", "pump"] },
];

export function humanizeSlug(slug = "") {
  if (!slug) return "Unnamed Sensor";
  return slug
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Resolves the best dynamic UI card type for a backend Thing object.
 */
export function resolveCardType(thing, overrideType = null) {
  const normalizedOverride = LEGACY_TYPE_MAP[overrideType] || overrideType;
  if (normalizedOverride && CARD_TYPE_META[normalizedOverride]) {
    return normalizedOverride;
  }

  const rawMetaType = thing?.meta?.card_type || thing?.meta?.cardType;
  const metaType = LEGACY_TYPE_MAP[rawMetaType] || rawMetaType;
  if (metaType && CARD_TYPE_META[metaType]) {
    return metaType;
  }

  const haystack = `${thing?.slug || ""} ${thing?.name || ""} ${thing?.unit || ""}`.toLowerCase();

  const isControllable =
    thing?.thing_type === THING_TYPE.ACTUATOR || thing?.thing_type === THING_TYPE.HYBRID;

  if (isControllable) {
    if (thing.data_type === DATA_TYPE.BOOL) return "bool";
    if (thing.data_type === DATA_TYPE.INT || thing.data_type === DATA_TYPE.FLOAT) {
      return "bar";
    }
  }

  for (const rule of KEYWORD_RULES) {
    if (rule.keywords.some((kw) => haystack.includes(kw))) {
      return rule.type;
    }
  }

  switch (thing?.data_type) {
    case DATA_TYPE.BOOL:
      return "bool";
    case DATA_TYPE.VECTOR3:
      return "vector3";
    default:
      return "simple";
  }
}

const REGISTRY_STORAGE_KEY = "hub_card_registry";

export function loadCardRegistry() {
  try {
    const raw = localStorage.getItem(REGISTRY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveCardRegistry(registry) {
  try {
    localStorage.setItem(REGISTRY_STORAGE_KEY, JSON.stringify(registry));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Automatically registers newly fetched things/sensors into the local card registry
 * and enriches each thing with resolved cardType, displayName, unit, and device metadata.
 */
export function autoRegisterThings(things = [], devices = []) {
  const registry = loadCardRegistry();
  const deviceMap = new Map(devices.map((d) => [String(d.id), d]));
  let newlyRegisteredCount = 0;

  const enriched = things.map((thing) => {
    const id = String(thing.id);
    const existing = registry[id];
    if (!existing) {
      newlyRegisteredCount += 1;
    }

    const cardType = resolveCardType(thing, existing?.overrideType || null);
    const meta = CARD_TYPE_META[cardType] || CARD_TYPE_META.simple;
    const device = deviceMap.get(String(thing.device_id));

    registry[id] = {
      thingId: id,
      deviceId: String(thing.device_id),
      slug: thing.slug,
      cardType,
      overrideType: existing?.overrideType
        ? LEGACY_TYPE_MAP[existing.overrideType] || existing.overrideType
        : null,
      autoRegisteredAt: existing?.autoRegisteredAt || new Date().toISOString(),
    };

    return {
      ...thing,
      id,
      cardType,
      cardMeta: meta,
      displayName: thing.name || humanizeSlug(thing.slug),
      displayUnit: thing.unit ?? meta.defaultUnit,
      deviceName: device?.name || `Device ${String(thing.device_id).slice(0, 6)}`,
      deviceType: device?.type ?? DEVICE_TYPE.NODE,
      deviceActive: device?.is_active ?? true,
      deviceRevoked: device?.is_revoked ?? false,
      isNewlyRegistered: !existing,
    };
  });

  saveCardRegistry(registry);
  return { cards: enriched, newlyRegisteredCount };
}

export function setCardTypeOverride(thingId, cardType) {
  const registry = loadCardRegistry();
  const id = String(thingId);
  const normalized = LEGACY_TYPE_MAP[cardType] || cardType;
  registry[id] = {
    ...(registry[id] || {}),
    thingId: id,
    overrideType: normalized || null,
    cardType: normalized || registry[id]?.cardType || "simple",
  };
  saveCardRegistry(registry);
}

/**
 * Generates a showcase of all 8 core card types for preview/testing.
 */
export function getDemoShowcaseData() {
  const demoDeviceId = "demo-esp32-hub-001";
  const demoDevices = [
    {
      id: demoDeviceId,
      name: "Demo Smart Hub",
      type: DEVICE_TYPE.HUB,
      is_active: true,
      is_revoked: false,
      is_registered: true,
    },
  ];

  const demoThings = [
    { id: "demo-level", device_id: demoDeviceId, slug: "oil_tank_level", name: "Tank Level (Water / Oil)", unit: "%", thing_type: 0, data_type: 1, is_active: true, hardware_address: "GPIO34" },
    { id: "demo-noise", device_id: demoDeviceId, slug: "noise_level", name: "Noise Level", unit: "dB", thing_type: 0, data_type: 1, is_active: true, hardware_address: "I2S0" },
    { id: "demo-bar", device_id: demoDeviceId, slug: "humidity_bar", name: "Bar / Slider", unit: "%", thing_type: 1, data_type: 0, is_active: true, hardware_address: "PWM0" },
    { id: "demo-gauge", device_id: demoDeviceId, slug: "temperature_gauge", name: "Gauge", unit: "°C", thing_type: 0, data_type: 1, is_active: true, hardware_address: "0x76" },
    { id: "demo-bool", device_id: demoDeviceId, slug: "relay_bool", name: "Bool / Switch", unit: "", thing_type: 1, data_type: 2, is_active: true, hardware_address: "GPIO26" },
    { id: "demo-lux", device_id: demoDeviceId, slug: "illuminance_lux", name: "Lux", unit: "lux", thing_type: 0, data_type: 0, is_active: true, hardware_address: "0x23" },
    { id: "demo-vector3", device_id: demoDeviceId, slug: "imu_vector3", name: "Vector3", unit: "m/s²", thing_type: 0, data_type: 3, is_active: true, hardware_address: "0x68" },
    { id: "demo-simple", device_id: demoDeviceId, slug: "cpu_simple", name: "Simple", unit: "%", thing_type: 0, data_type: 1, is_active: true, hardware_address: "0" },
  ];

  const demoTelemetry = {
    "demo-level": 72.4,
    "demo-noise": 46.2,
    "demo-bar": 65,
    "demo-gauge": 24.6,
    "demo-bool": true,
    "demo-lux": 640,
    "demo-vector3": { x: 0.12, y: -0.04, z: 9.81 },
    "demo-simple": 31.8,
  };

  return { demoDevices, demoThings, demoTelemetry };
}
