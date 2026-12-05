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
  water_level: {
    id: "water_level",
    label: "Water Level",
    defaultUnit: "%",
    min: 0,
    max: 100,
    accent: "cyan",
  },
  air_quality: {
    id: "air_quality",
    label: "Air Quality",
    defaultUnit: "AQI",
    min: 0,
    max: 500,
    accent: "emerald",
  },
  pressure: {
    id: "pressure",
    label: "Pressure",
    defaultUnit: "hPa",
    min: 950,
    max: 1050,
    accent: "indigo",
  },
  temperature: {
    id: "temperature",
    label: "Temperature",
    defaultUnit: "°C",
    min: -10,
    max: 60,
    accent: "amber",
  },
  humidity: {
    id: "humidity",
    label: "Humidity",
    defaultUnit: "%RH",
    min: 0,
    max: 100,
    accent: "sky",
  },
  power: {
    id: "power",
    label: "Power & Energy",
    defaultUnit: "W",
    min: 0,
    max: 3000,
    accent: "yellow",
  },
  light: {
    id: "light",
    label: "Illuminance",
    defaultUnit: "lux",
    min: 0,
    max: 2000,
    accent: "amber",
  },
  motion: {
    id: "motion",
    label: "Motion / Presence",
    defaultUnit: "",
    min: 0,
    max: 1,
    accent: "emerald",
  },
  contact: {
    id: "contact",
    label: "Door / Contact",
    defaultUnit: "",
    min: 0,
    max: 1,
    accent: "rose",
  },
  battery: {
    id: "battery",
    label: "Battery",
    defaultUnit: "%",
    min: 0,
    max: 100,
    accent: "emerald",
  },
  flow: {
    id: "flow",
    label: "Flow / Speed",
    defaultUnit: "L/min",
    min: 0,
    max: 100,
    accent: "cyan",
  },
  sound: {
    id: "sound",
    label: "Sound / Noise",
    defaultUnit: "dB",
    min: 20,
    max: 120,
    accent: "violet",
  },
  soil: {
    id: "soil",
    label: "Soil / pH",
    defaultUnit: "%",
    min: 0,
    max: 100,
    accent: "lime",
  },
  location: {
    id: "location",
    label: "GPS / Location",
    defaultUnit: "",
    min: 0,
    max: 1,
    accent: "sky",
  },
  actuator_switch: {
    id: "actuator_switch",
    label: "Switch / Relay",
    defaultUnit: "",
    min: 0,
    max: 1,
    accent: "emerald",
  },
  actuator_slider: {
    id: "actuator_slider",
    label: "Variable Control",
    defaultUnit: "%",
    min: 0,
    max: 100,
    accent: "emerald",
  },
  rgb: {
    id: "rgb",
    label: "RGB Light",
    defaultUnit: "",
    min: 0,
    max: 255,
    accent: "violet",
  },
  vector3: {
    id: "vector3",
    label: "3-Axis Vector",
    defaultUnit: "m/s²",
    min: -20,
    max: 20,
    accent: "violet",
  },
  string_status: {
    id: "string_status",
    label: "Status / Text",
    defaultUnit: "",
    min: 0,
    max: 1,
    accent: "slate",
  },
  dict_telemetry: {
    id: "dict_telemetry",
    label: "Multi-Metric",
    defaultUnit: "",
    min: 0,
    max: 1,
    accent: "indigo",
  },
  generic_sensor: {
    id: "generic_sensor",
    label: "Numeric Sensor",
    defaultUnit: "",
    min: 0,
    max: 100,
    accent: "emerald",
  },
};

const KEYWORD_RULES = [
  { type: "water_level", keywords: ["water_level", "water", "tank", "level", "reservoir", "depth", "liquid", "ultrasonic"] },
  { type: "air_quality", keywords: ["air_quality", "air", "aqi", "co2", "voc", "tvoc", "pm25", "pm2.5", "pm10", "iaq", "gas", "smoke", "mq135", "mq2"] },
  { type: "pressure", keywords: ["pressure", "baro", "bmp", "bme", "hpa", "kpa", "psi", "mbar"] },
  { type: "temperature", keywords: ["temp", "temperature", "therm", "dht_t", "ds18b20", "celsius", "fahrenheit"] },
  { type: "humidity", keywords: ["humid", "humidity", "rh", "dew"] },
  { type: "soil", keywords: ["soil", "ph", "moisture", "irrigation", "npk"] },
  { type: "power", keywords: ["power", "watt", "volt", "voltage", "current", "amp", "energy", "kwh", "pzem", "ina219"] },
  { type: "light", keywords: ["light", "lux", "ldr", "bh1750", "illuminance", "brightness", "uv", "solar"] },
  { type: "battery", keywords: ["battery", "batt", "soc", "charge"] },
  { type: "flow", keywords: ["flow", "wind", "speed", "rpm", "anemometer"] },
  { type: "sound", keywords: ["sound", "noise", "mic", "audio", "decibel", "db"] },
  { type: "location", keywords: ["gps", "location", "coord", "geo", "lat", "lon"] },
  { type: "motion", keywords: ["motion", "pir", "presence", "occupancy", "radar", "movement"] },
  { type: "contact", keywords: ["door", "window", "contact", "reed", "lock", "latch", "gate"] },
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
  if (overrideType && CARD_TYPE_META[overrideType]) {
    return overrideType;
  }

  const metaType = thing?.meta?.card_type || thing?.meta?.cardType;
  if (metaType && CARD_TYPE_META[metaType]) {
    return metaType;
  }

  const haystack = `${thing?.slug || ""} ${thing?.name || ""} ${thing?.unit || ""}`.toLowerCase();

  if (["rgb", "neopixel", "ws2812", "led_strip", "color_light", "color"].some((kw) => haystack.includes(kw))) {
    return "rgb";
  }

  // Actuators & Hybrids get interactive controls unless they have a very specific sensor-only type
  const isControllable =
    thing?.thing_type === THING_TYPE.ACTUATOR || thing?.thing_type === THING_TYPE.HYBRID;

  if (isControllable) {
    if (thing.data_type === DATA_TYPE.BOOL) return "actuator_switch";
    if (thing.data_type === DATA_TYPE.INT || thing.data_type === DATA_TYPE.FLOAT) {
      return "actuator_slider";
    }
  }

  for (const rule of KEYWORD_RULES) {
    if (rule.keywords.some((kw) => haystack.includes(kw))) {
      return rule.type;
    }
  }

  // Fallback by data_type
  switch (thing?.data_type) {
    case DATA_TYPE.BOOL:
      return "motion";
    case DATA_TYPE.VECTOR3:
      return "vector3";
    case DATA_TYPE.STRING:
      return "string_status";
    case DATA_TYPE.DICT:
      return "dict_telemetry";
    default:
      return "generic_sensor";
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
    const meta = CARD_TYPE_META[cardType] || CARD_TYPE_META.generic_sensor;
    const device = deviceMap.get(String(thing.device_id));

    registry[id] = {
      thingId: id,
      deviceId: String(thing.device_id),
      slug: thing.slug,
      cardType,
      overrideType: existing?.overrideType || null,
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
  registry[id] = {
    ...(registry[id] || {}),
    thingId: id,
    overrideType: cardType || null,
    cardType: cardType || registry[id]?.cardType || "generic_sensor",
  };
  saveCardRegistry(registry);
}

/**
 * Generates a full showcase of all card types for preview/testing when no hardware is streaming yet.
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
    { id: "demo-water", device_id: demoDeviceId, slug: "water_level", name: "Main Tank Level", unit: "%", thing_type: 0, data_type: 1, is_active: true, hardware_address: "GPIO34" },
    { id: "demo-aqi", device_id: demoDeviceId, slug: "air_quality", name: "Living Room AQI", unit: "AQI", thing_type: 0, data_type: 0, is_active: true, hardware_address: "0x5A" },
    { id: "demo-pressure", device_id: demoDeviceId, slug: "barometric_pressure", name: "Atmospheric Pressure", unit: "hPa", thing_type: 0, data_type: 1, is_active: true, hardware_address: "0x76" },
    { id: "demo-temp", device_id: demoDeviceId, slug: "temperature", name: "Ambient Temperature", unit: "°C", thing_type: 0, data_type: 1, is_active: true, hardware_address: "0x76" },
    { id: "demo-humid", device_id: demoDeviceId, slug: "humidity", name: "Relative Humidity", unit: "%RH", thing_type: 0, data_type: 1, is_active: true, hardware_address: "0x76" },
    { id: "demo-power", device_id: demoDeviceId, slug: "power_meter", name: "Main Line Power", unit: "W", thing_type: 0, data_type: 1, is_active: true, hardware_address: "UART1" },
    { id: "demo-light", device_id: demoDeviceId, slug: "illuminance_lux", name: "Studio Light", unit: "lux", thing_type: 0, data_type: 0, is_active: true, hardware_address: "0x23" },
    { id: "demo-motion", device_id: demoDeviceId, slug: "pir_motion", name: "Hallway Motion", unit: "", thing_type: 0, data_type: 2, is_active: true, hardware_address: "GPIO14" },
    { id: "demo-door", device_id: demoDeviceId, slug: "front_door", name: "Front Door Contact", unit: "", thing_type: 0, data_type: 2, is_active: true, hardware_address: "GPIO12" },
    { id: "demo-pump", device_id: demoDeviceId, slug: "water_pump", name: "Water Pump Relay", unit: "", thing_type: 1, data_type: 2, is_active: true, hardware_address: "GPIO26" },
    { id: "demo-dimmer", device_id: demoDeviceId, slug: "fan_speed", name: "Exhaust Fan Speed", unit: "%", thing_type: 1, data_type: 0, is_active: true, hardware_address: "PWM0" },
    { id: "demo-rgb", device_id: demoDeviceId, slug: "rgb_strip", name: "Desk RGB Strip", unit: "", thing_type: 2, data_type: 4, is_active: true, hardware_address: "GPIO18" },
    { id: "demo-battery", device_id: demoDeviceId, slug: "solar_battery", name: "Backup Battery", unit: "%", thing_type: 0, data_type: 0, is_active: true, hardware_address: "ADC1" },
    { id: "demo-flow", device_id: demoDeviceId, slug: "water_flow", name: "Inlet Flow Rate", unit: "L/min", thing_type: 0, data_type: 1, is_active: true, hardware_address: "GPIO27" },
    { id: "demo-sound", device_id: demoDeviceId, slug: "noise_level", name: "Workshop Noise", unit: "dB", thing_type: 0, data_type: 1, is_active: true, hardware_address: "I2S0" },
    { id: "demo-soil", device_id: demoDeviceId, slug: "soil_moisture", name: "Greenhouse Soil", unit: "%", thing_type: 0, data_type: 1, is_active: true, hardware_address: "ADC2" },
    { id: "demo-imu", device_id: demoDeviceId, slug: "imu_accel", name: "3-Axis Accelerometer", unit: "m/s²", thing_type: 0, data_type: 3, is_active: true, hardware_address: "0x68" },
    { id: "demo-gps", device_id: demoDeviceId, slug: "gps_location", name: "Rover GPS", unit: "", thing_type: 0, data_type: 5, is_active: true, hardware_address: "UART2" },
    { id: "demo-status", device_id: demoDeviceId, slug: "system_status", name: "Firmware State", unit: "", thing_type: 0, data_type: 4, is_active: true, hardware_address: "0" },
    { id: "demo-dict", device_id: demoDeviceId, slug: "bme680_bundle", name: "Env Telemetry", unit: "", thing_type: 0, data_type: 5, is_active: true, hardware_address: "0x77" },
    { id: "demo-generic", device_id: demoDeviceId, slug: "cpu_load", name: "MCU Load", unit: "%", thing_type: 0, data_type: 1, is_active: true, hardware_address: "0" },
  ];

  const demoTelemetry = {
    "demo-water": 72.4,
    "demo-aqi": 38,
    "demo-pressure": 1013.2,
    "demo-temp": 24.6,
    "demo-humid": 54.2,
    "demo-power": 428.5,
    "demo-light": 640,
    "demo-motion": true,
    "demo-door": false,
    "demo-pump": true,
    "demo-dimmer": 65,
    "demo-rgb": "#10b981",
    "demo-battery": 84,
    "demo-flow": 14.8,
    "demo-sound": 46.2,
    "demo-soil": 61.5,
    "demo-imu": { x: 0.12, y: -0.04, z: 9.81 },
    "demo-gps": { lat: 12.9716, lng: 77.5946, alt: 920 },
    "demo-status": "ONLINE_SYNC_OK",
    "demo-dict": { pm25: 11.4, co2: 432, voc: 0.24 },
    "demo-generic": 31.8,
  };

  return { demoDevices, demoThings, demoTelemetry };
}
