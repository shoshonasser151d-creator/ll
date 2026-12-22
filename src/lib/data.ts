// TECHVERSE catalogue, rooms and hotspot coordinates.
// All coordinates are percentages of the illustration they sit on (x from left, y from top),
// so they stay accurate at every size. Prices are sample prototype prices in Jordanian Dinars.

export const CATEGORIES = [
  "Laptops",
  "Monitors",
  "Accessories",
  "Lighting",
  "Audio",
  "TV & Cinema",
  "Gaming",
  "Kitchen",
  "Smart Home",
  "Cameras",
] as const;
export type Category = (typeof CATEGORIES)[number];
export type Tag = "bestseller" | "new" | "sale";

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: Category;
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  tags: Tag[];
  inStock: boolean;
  colors: { name: string; hex: string }[];
  image: string;
  blurb: string;
  specs: string[];
}

const SWATCH = {
  black: { name: "Black", hex: "#1C1E26" },
  midnight: { name: "Midnight", hex: "#232A45" },
  silver: { name: "Silver", hex: "#D5D8E0" },
  white: { name: "White", hex: "#F3F3EF" },
  graphite: { name: "Graphite", hex: "#4B4F5C" },
  blue: { name: "Blue", hex: "#485BFF" },
  starlight: { name: "Starlight", hex: "#E7DCC8" },
  mint: { name: "Mint", hex: "#BDEEDC" },
  coral: { name: "Coral", hex: "#FF795B" },
  oak: { name: "Oak", hex: "#C9A27A" },
  cream: { name: "Cream", hex: "#F1E9D6" },
};
type SwatchKey = keyof typeof SWATCH;

function P(
  id: string,
  name: string,
  brand: string,
  category: Category,
  price: number,
  rating: number,
  reviews: number,
  image: string,
  colors: SwatchKey[],
  blurb: string,
  specs: string[],
  extra: { oldPrice?: number; tags?: Tag[]; inStock?: boolean } = {},
): Product {
  return {
    id,
    name,
    brand,
    category,
    price,
    rating,
    reviews,
    image: `/images/products/${image}.jpg`,
    colors: colors.map((c) => SWATCH[c]),
    blurb,
    specs,
    oldPrice: extra.oldPrice,
    tags: extra.tags ?? [],
    inStock: extra.inStock ?? true,
  };
}

export const PRODUCTS: Product[] = [
  P("sony-wh1000xm5", "Sony WH-1000XM5 Wireless Headphones", "Sony", "Audio", 149, 4.8, 2140, "sony-headphones", ["black", "silver", "midnight"],
    "Industry-leading noise cancelling and 30 hours of battery for deep-focus work and late-night listening.",
    ["30 h battery", "Adaptive noise cancelling", "Multipoint Bluetooth"], { oldPrice: 179, tags: ["bestseller", "sale"] }),
  P("jbl-tune-770nc", "JBL Tune 770NC Headphones", "JBL", "Audio", 59, 4.5, 812, "jbl-headphones", ["white", "black", "blue"],
    "Lightweight over-ear headphones with punchy JBL Pure Bass sound and adaptive noise cancelling.",
    ["44 h battery", "Foldable design", "Hands-free calls"]),
  P("macbook-air-m3", "Apple MacBook Air 13″ M3", "Apple", "Laptops", 799, 4.9, 1386, "macbook-air", ["silver", "midnight", "starlight"],
    "Strikingly thin, silent and fast. The M3 chip handles work, study and creative projects on a single charge.",
    ["Apple M3 chip", "18 h battery", "13.6″ Liquid Retina"], { tags: ["new", "bestseller"] }),
  P("asus-zenbook-14", "ASUS Zenbook 14 OLED", "ASUS", "Laptops", 649, 4.6, 421, "asus-zenbook", ["midnight", "silver"],
    "A vivid 3K OLED display in a 1.2 kg body, built for people who work from anywhere.",
    ["Intel Core Ultra 7", "3K OLED 120 Hz", "1.2 kg"], { oldPrice: 699, tags: ["sale"] }),
  P("samsung-m7", "Samsung Smart Monitor M7 32″", "Samsung", "Monitors", 229, 4.7, 965, "samsung-monitor", ["white", "black"],
    "A 4K monitor that streams, browses and runs office apps on its own. No computer required.",
    ["32″ 4K UHD", "Built-in smart TV apps", "USB-C 65 W"], { oldPrice: 269, tags: ["sale", "new"] }),
  P("lg-ultrawide-34", "LG UltraWide 34″ Curved Monitor", "LG", "Monitors", 319, 4.6, 388, "lg-ultrawide", ["black"],
    "A 21:9 curved canvas that replaces two screens for timelines, spreadsheets and immersive games.",
    ["34″ WQHD curved", "160 Hz refresh", "HDR10"], { inStock: false }),
  P("logitech-mx-keys", "Logitech MX Keys S Keyboard", "Logitech", "Accessories", 85, 4.8, 1502, "logitech-keys", ["white", "graphite"],
    "Spherically dished keys and smart backlighting make long typing sessions fast, quiet and precise.",
    ["Pairs with 3 devices", "Smart backlighting", "USB-C rechargeable"], { tags: ["bestseller"] }),
  P("keychron-k2", "Keychron K2 Mechanical Keyboard", "Keychron", "Accessories", 69, 4.7, 640, "keychron", ["graphite", "white"],
    "A compact 75% wireless mechanical keyboard with satisfying tactile switches for Mac and Windows.",
    ["Hot-swappable switches", "Bluetooth 5.1", "72 h battery"], { tags: ["new"] }),
  P("logitech-m650", "Logitech Signature Wireless Mouse", "Logitech", "Accessories", 39, 4.7, 2310, "logitech-mouse", ["graphite", "white", "coral"],
    "Whisper-quiet clicks and SmartWheel scrolling that shifts between precision and speed automatically.",
    ["Silent clicks", "24-month battery", "Bluetooth + USB receiver"], { tags: ["bestseller"] }),
  P("apple-magic-mouse", "Apple Magic Mouse", "Apple", "Accessories", 65, 4.3, 918, "magic-mouse", ["white", "black"],
    "A seamless multi-touch surface for swiping between pages and scrolling through documents.",
    ["Multi-touch surface", "USB-C charging", "Month-long battery"]),
  P("yeelight-desk-lamp", "Yeelight Oak Smart Desk Lamp", "Yeelight", "Lighting", 35, 4.6, 356, "desk-lamp", ["oak", "black"],
    "An adjustable oak-arm lamp with flicker-free light that follows your day from cool focus to warm wind-down.",
    ["Adjustable colour temperature", "App and voice control", "Flicker-free LED"]),
  P("hue-filament-lamp", "Philips Hue Filament Table Lamp", "Philips", "Lighting", 65, 4.5, 214, "hue-filament-lamp", ["black"],
    "A sculptural wire lamp with a dimmable smart filament bulb for a soft, golden evening glow.",
    ["Dimmable warm light", "Works with Hue app", "Schedules and scenes"], { tags: ["new"] }),
  P("hue-bedside-lamp", "Philips Hue Bedside Smart Lamp", "Philips", "Lighting", 55, 4.6, 302, "hue-bedside-lamp", ["cream", "white"],
    "Wake up gently with a simulated sunrise and fall asleep with a slow, warm fade.",
    ["Sunrise wake-up", "Touch dimming", "Voice control"], { oldPrice: 65, tags: ["sale"] }),
  P("hue-starter-kit", "Philips Hue Smart Bulb Starter Kit", "Philips", "Lighting", 89, 4.8, 1764, "hue-bulbs", ["white"],
    "Two colour bulbs and a bridge. Everything you need to light a room in 16 million colours.",
    ["2 bulbs + bridge", "16 million colours", "Automations"], { tags: ["bestseller"] }),
  P("nanoleaf-hexagons", "Nanoleaf Shapes Hexagon Kit", "Nanoleaf", "Lighting", 129, 4.7, 588, "nanoleaf", ["white"],
    "Modular light panels that react to music and screen content. Arrange them any way you like.",
    ["9 panels included", "Reacts to music", "Touch reactive"], { oldPrice: 149, tags: ["sale"] }),
  P("govee-string-lights", "Govee Smart Outdoor String Lights", "Govee", "Lighting", 45, 4.5, 433, "string-lights", ["black"],
    "Weatherproof warm-white bulbs you can dim and schedule from your phone for effortless evenings outside.",
    ["15 m, 15 bulbs", "IP65 weatherproof", "App scheduling"], { tags: ["new"] }),
  P("nest-audio", "Google Nest Audio Smart Speaker", "Google", "Audio", 69, 4.6, 742, "nest-audio", ["graphite", "white"],
    "Room-filling sound with Google Assistant built in. Ask for music, timers, lights and answers.",
    ["75 mm woofer", "Google Assistant", "Multi-room audio"]),
  P("nest-mini", "Google Nest Mini", "Google", "Audio", 29, 4.5, 1980, "nest-mini", ["white", "graphite", "coral"],
    "The small speaker that controls your smart home. Fits on any shelf or mounts on the wall.",
    ["Voice control", "Wall mountable", "Works with 50,000+ devices"], { tags: ["bestseller"] }),
  P("echo-dot-5", "Amazon Echo Dot (5th Gen)", "Amazon", "Audio", 35, 4.7, 2650, "echo-dot", ["white", "graphite", "blue"],
    "Alexa in a compact sphere with clearer vocals and deeper bass than any Echo Dot before it.",
    ["Alexa built in", "Temperature sensor", "Smart home hub"], { oldPrice: 45, tags: ["sale", "bestseller"] }),
  P("echo-dot-clock", "Amazon Echo Dot with Clock", "Amazon", "Smart Home", 45, 4.6, 890, "echo-clock", ["white", "blue"],
    "A bedside smart speaker with an LED display for the time, alarms and tomorrow's weather.",
    ["LED time display", "Tap to snooze", "Alexa routines"], { tags: ["new"] }),
  P("jbl-flip-6", "JBL Flip 6 Portable Speaker", "JBL", "Audio", 79, 4.8, 3120, "jbl-flip", ["black", "blue", "coral"],
    "Bold sound in a waterproof body that goes from the terrace to the beach with 12 hours of playtime.",
    ["IP67 waterproof", "12 h playtime", "PartyBoost pairing"], { oldPrice: 95, tags: ["bestseller", "sale"] }),
  P("marshall-acton", "Marshall Acton III Speaker", "Marshall", "Audio", 219, 4.8, 476, "marshall", ["black", "cream"],
    "Iconic amp styling with a wide stereo soundstage that fills the living room.",
    ["Bluetooth 5.2", "Analogue tone controls", "Wide stereo sound"]),
  P("samsung-tv-65", "Samsung 65″ Crystal UHD 4K Smart TV", "Samsung", "TV & Cinema", 549, 4.7, 1290, "samsung-tv", ["black"],
    "A slim 65-inch 4K screen with vivid Crystal colour and every streaming app built in.",
    ["65″ 4K UHD", "HDR10+", "Smart Hub apps"], { oldPrice: 629, tags: ["bestseller", "sale"] }),
  P("lg-oled-c3", "LG C3 55″ OLED evo TV", "LG", "TV & Cinema", 899, 4.9, 804, "lg-oled", ["black"],
    "Perfect blacks and infinite contrast from self-lit pixels, ideal for films and next-gen gaming.",
    ["55″ OLED evo", "120 Hz, 4× HDMI 2.1", "Dolby Vision & Atmos"], { inStock: false }),
  P("samsung-soundbar", "Samsung Q-Series Soundbar", "Samsung", "TV & Cinema", 189, 4.6, 512, "soundbar", ["black"],
    "Slim Dolby Atmos soundbar that adds cinematic depth and clear dialogue to any TV.",
    ["Dolby Atmos", "Wireless subwoofer ready", "Bluetooth and HDMI eARC"], { tags: ["new"] }),
  P("xiaomi-robot-vacuum", "Xiaomi Robot Vacuum S10", "Xiaomi", "Smart Home", 199, 4.6, 1104, "robot-vacuum", ["white"],
    "Laser navigation maps your home and cleans room by room while you are out.",
    ["LDS laser navigation", "4000 Pa suction", "Vacuum and mop"], { oldPrice: 239, tags: ["sale"] }),
  P("rog-strix-pc", "ASUS ROG Strix Gaming PC", "ASUS", "Gaming", 1299, 4.8, 268, "gaming-pc", ["black"],
    "A liquid-cooled tower with RTX graphics, tuned for high-frame-rate 1440p gaming and streaming.",
    ["RTX 4070 Super", "32 GB DDR5", "1 TB NVMe SSD"], { tags: ["new"] }),
  P("lg-ultragear-27", "LG UltraGear 27″ Gaming Monitor", "LG", "Monitors", 259, 4.7, 934, "gaming-monitor", ["black"],
    "A 1 ms QHD panel at 165 Hz for smooth, tear-free competitive play.",
    ["27″ QHD IPS", "165 Hz, 1 ms", "G-Sync compatible"], { oldPrice: 299, tags: ["sale"] }),
  P("razer-blackshark", "Razer BlackShark V2 Headset", "Razer", "Gaming", 75, 4.6, 1420, "gaming-headset", ["black"],
    "Esports-grade spatial audio and a detachable mic that keeps your callouts crystal clear.",
    ["THX spatial audio", "Detachable mic", "Memory foam cushions"], { tags: ["bestseller"] }),
  P("razer-huntsman", "Razer Huntsman Mini RGB Keyboard", "Razer", "Gaming", 89, 4.7, 698, "rgb-keyboard", ["black", "white"],
    "A 60% optical keyboard with per-key RGB lighting and near-instant actuation.",
    ["Optical switches", "Per-key RGB", "Detachable USB-C"]),
  P("nintendo-switch", "Nintendo Switch OLED", "Nintendo", "Gaming", 249, 4.9, 4210, "switch", ["white", "coral"],
    "Play on the TV or take it anywhere. The vivid 7-inch OLED screen makes every game pop.",
    ["7″ OLED screen", "64 GB storage", "TV, tabletop and handheld"], { tags: ["bestseller"] }),
  P("xbox-controller", "Xbox Wireless Controller", "Microsoft", "Gaming", 49, 4.8, 2876, "xbox-controller", ["white", "black", "blue"],
    "Textured grips and a hybrid D-pad, ready for Xbox, PC and mobile over Bluetooth.",
    ["Bluetooth and USB-C", "40 h battery", "Share button"], { tags: ["bestseller"] }),
  P("dualsense", "Sony DualSense Controller", "Sony", "Gaming", 55, 4.8, 3105, "dualsense", ["white", "midnight"],
    "Haptic feedback and adaptive triggers let you feel every surface, impact and pull.",
    ["Haptic feedback", "Adaptive triggers", "Built-in microphone"], { inStock: false }),
  P("meta-quest-3", "Meta Quest 3 VR Headset", "Meta", "Gaming", 399, 4.7, 1156, "vr-headset", ["white"],
    "Mixed reality that blends games and workouts into your room. No PC or cables needed.",
    ["4K+ Infinite Display", "Full-colour passthrough", "128 GB"], { tags: ["new"] }),
  P("delonghi-coffee", "De'Longhi Smart Coffee Machine", "De'Longhi", "Kitchen", 119, 4.7, 1288, "coffee", ["silver", "black"],
    "Barista-style espresso at home. Schedule your morning cup from bed with the companion app.",
    ["15-bar pump", "Milk frother", "App scheduling"], { oldPrice: 139, tags: ["new", "sale"] }),
  P("philips-airfryer", "Philips Airfryer XL", "Philips", "Kitchen", 99, 4.8, 2204, "air-fryer", ["black"],
    "Crispy results with up to 90% less fat, plus guided recipes that set time and temperature for you.",
    ["6.2 L capacity", "Rapid Air technology", "Dishwasher-safe basket"], { tags: ["bestseller"] }),
  P("samsung-family-hub", "Samsung Family Hub Smart Refrigerator", "Samsung", "Kitchen", 1499, 4.7, 196, "fridge", ["silver"],
    "See inside from your phone, plan meals and share notes on the built-in touchscreen.",
    ["21.5″ touchscreen", "Internal cameras", "SmartThings hub"], { tags: ["new"] }),
  P("smeg-kettle", "SMEG Variable Temperature Kettle", "SMEG", "Kitchen", 95, 4.6, 540, "smeg-kettle", ["cream", "mint", "black"],
    "Retro curves with seven temperature settings for perfect green tea, coffee and everything between.",
    ["7 temperature settings", "1.7 L", "Keep-warm function"]),
  P("xiaomi-kettle", "Xiaomi Smart Glass Kettle", "Xiaomi", "Kitchen", 29, 4.4, 322, "glass-kettle", ["black"],
    "A borosilicate glass kettle you can start and monitor from the Mi Home app.",
    ["1.5 L glass body", "App control", "Boil-dry protection"], { inStock: false }),
  P("bosch-oven", "Bosch Series 6 Built-in Oven", "Bosch", "Kitchen", 459, 4.7, 174, "oven", ["silver", "black"],
    "Even 3D hot-air baking on three levels, with remote preheating from your phone.",
    ["71 L capacity", "Home Connect Wi-Fi", "Pyrolytic self-cleaning"], { oldPrice: 499, tags: ["sale"] }),
  P("xiaomi-air-purifier", "Xiaomi Smart Air Purifier 4", "Xiaomi", "Smart Home", 119, 4.7, 876, "air-purifier", ["white"],
    "Removes 99.97% of particles and runs whisper-quiet through the night.",
    ["HEPA filtration", "32 dB night mode", "Rooms up to 48 m²"], { tags: ["bestseller"] }),
  P("tapo-camera", "TP-Link Tapo Smart Home Camera", "TP-Link", "Cameras", 59, 4.6, 1640, "camera", ["white"],
    "Weatherproof 2K security camera with colour night vision and person detection alerts.",
    ["2K QHD video", "Colour night vision", "IP66 weatherproof"], { oldPrice: 75, tags: ["sale", "new"] }),
  P("ring-doorbell", "Ring Video Doorbell", "Ring", "Cameras", 89, 4.6, 2012, "doorbell", ["silver", "black"],
    "See, hear and speak to visitors from anywhere with head-to-toe HD video.",
    ["1536p HD+ video", "Two-way talk", "Rechargeable battery"], { tags: ["bestseller"] }),
  P("xgimi-projector", "XGIMI MoGo 2 Portable Projector", "XGIMI", "TV & Cinema", 299, 4.6, 344, "projector", ["white"],
    "A pocket cinema with auto-focus and built-in speakers for film nights on the terrace.",
    ["1080p, 400 ISO lumens", "Auto keystone and focus", "Built-in 8 W speakers"], { tags: ["new"] }),
  P("dji-mini-3", "DJI Mini 3 Camera Drone", "DJI", "Cameras", 399, 4.8, 728, "drone", ["white"],
    "Under 249 g with 4K HDR video and 38 minutes of flight. Easy to fly from day one.",
    ["4K HDR video", "38 min flight time", "Under 249 g"]),
];

const productMap = new Map(PRODUCTS.map((p) => [p.id, p]));
export const findProduct = (id: string): Product | undefined => productMap.get(id);
export function getProduct(id: string): Product {
  const p = productMap.get(id);
  if (!p) throw new Error(`Unknown product: ${id}`);
  return p;
}

export interface Slot {
  id: string;
  label: string;
  x: number;
  y: number;
  /** First option is the device shown by default; the rest are alternatives. */
  options: string[];
}

export interface Room {
  slug: string;
  index: string;
  name: string;
  tagline: string;
  description: string;
  image: string;
  tint: string;
  slots: Slot[];
  /** Outline of the room on the house illustration. */
  poly: [number, number][];
  /** Where the room label appears on the house illustration. */
  label: [number, number];
}

export const ROOMS: Room[] = [
  {
    slug: "living-room",
    index: "01",
    name: "Living Room",
    tagline: "Cinema nights, sorted.",
    description: "Big-screen entertainment, immersive sound and a floor that cleans itself.",
    image: "/images/room-living-room.jpg",
    tint: "#E1F3FF",
    slots: [
      { id: "tv", label: "Smart TV", x: 26.2, y: 29, options: ["samsung-tv-65", "lg-oled-c3"] },
      { id: "sound", label: "Sound system", x: 28, y: 41.9, options: ["samsung-soundbar", "marshall-acton"] },
      { id: "speaker", label: "Smart speaker", x: 51, y: 56.2, options: ["echo-dot-5", "nest-mini", "nest-audio"] },
      { id: "vacuum", label: "Robot vacuum", x: 18.2, y: 63.5, options: ["xiaomi-robot-vacuum"] },
      { id: "light", label: "Smart lighting", x: 81.6, y: 30.4, options: ["hue-starter-kit", "hue-filament-lamp"] },
    ],
    poly: [[4.5, 45.8], [35.2, 48.5], [35.2, 75], [27.6, 79.4], [4.8, 73.7]],
    label: [20, 49.5],
  },
  {
    slug: "home-office",
    index: "02",
    name: "Home Office",
    tagline: "Focus, upgraded.",
    description: "A calm, capable workspace. Tap any device to shop it, or swap it to build your own setup.",
    image: "/images/room-home-office.jpg",
    tint: "#E8E5FF",
    slots: [
      { id: "laptop", label: "Laptop", x: 30, y: 42.8, options: ["macbook-air-m3", "asus-zenbook-14"] },
      { id: "monitor", label: "External monitor", x: 43.5, y: 31.3, options: ["samsung-m7", "lg-ultrawide-34"] },
      { id: "keyboard", label: "Wireless keyboard", x: 46.4, y: 43.1, options: ["logitech-mx-keys", "keychron-k2"] },
      { id: "mouse", label: "Wireless mouse", x: 53.8, y: 40.8, options: ["logitech-m650", "apple-magic-mouse"] },
      { id: "lamp", label: "Desk lamp", x: 60.8, y: 26.7, options: ["yeelight-desk-lamp", "hue-filament-lamp"] },
      { id: "headphones", label: "Headphones", x: 55.5, y: 32.2, options: ["sony-wh1000xm5", "jbl-tune-770nc"] },
      { id: "speaker", label: "Smart speaker", x: 65.3, y: 36.6, options: ["nest-audio", "nest-mini", "echo-dot-5"] },
    ],
    poly: [[4.5, 15.8], [29.4, 17.5], [29.4, 43.3], [4.5, 41.2]],
    label: [17, 19.5],
  },
  {
    slug: "gaming-room",
    index: "03",
    name: "Gaming Room",
    tagline: "Play without limits.",
    description: "High frame rates, reactive lighting and every way to play, from handheld to VR.",
    image: "/images/room-gaming-room.jpg",
    tint: "#F0E3FF",
    slots: [
      { id: "lights", label: "Wall lighting", x: 35.9, y: 20.7, options: ["nanoleaf-hexagons"] },
      { id: "monitor", label: "Gaming monitor", x: 37.3, y: 33.1, options: ["lg-ultragear-27", "lg-ultrawide-34"] },
      { id: "pc", label: "Gaming PC", x: 53.2, y: 30.8, options: ["rog-strix-pc"] },
      { id: "keyboard", label: "RGB keyboard", x: 39, y: 45.1, options: ["razer-huntsman", "keychron-k2"] },
      { id: "headset", label: "Headset", x: 23.5, y: 41.9, options: ["razer-blackshark", "sony-wh1000xm5"] },
      { id: "console", label: "Console", x: 64.2, y: 27.6, options: ["nintendo-switch"] },
      { id: "controller", label: "Controller", x: 72.3, y: 32.2, options: ["xbox-controller", "dualsense"] },
      { id: "vr", label: "VR headset", x: 78.7, y: 34.5, options: ["meta-quest-3"] },
    ],
    poly: [[31.6, 17.8], [56.8, 19.8], [56.8, 47.1], [31.6, 43.5]],
    label: [44.2, 21.5],
  },
  {
    slug: "kitchen",
    index: "04",
    name: "Kitchen",
    tagline: "Mornings made easy.",
    description: "From your first espresso to dinner for six, with appliances that think ahead.",
    image: "/images/room-kitchen.jpg",
    tint: "#D4F3E8",
    slots: [
      { id: "fridge", label: "Smart refrigerator", x: 20.7, y: 41.4, options: ["samsung-family-hub"] },
      { id: "oven", label: "Built-in oven", x: 36.8, y: 35.5, options: ["bosch-oven"] },
      { id: "coffee", label: "Coffee machine", x: 44.9, y: 32.2, options: ["delonghi-coffee"] },
      { id: "airfryer", label: "Air fryer", x: 58.5, y: 33.3, options: ["philips-airfryer"] },
      { id: "kettle", label: "Kettle", x: 65.3, y: 35.7, options: ["smeg-kettle", "xiaomi-kettle"] },
    ],
    poly: [[36.6, 48.8], [65.3, 52.9], [65.3, 81], [56.6, 84], [36.6, 74.8]],
    label: [51, 53.5],
  },
  {
    slug: "bedroom",
    index: "05",
    name: "Bedroom",
    tagline: "Rest, by design.",
    description: "Gentle light, cleaner air and quiet sound for better evenings and easier mornings.",
    image: "/images/room-bedroom.jpg",
    tint: "#FFE9E2",
    slots: [
      { id: "bulbs", label: "Smart bulbs", x: 55.2, y: 20.3, options: ["hue-starter-kit"] },
      { id: "lamp", label: "Bedside lamp", x: 19.5, y: 41.4, options: ["hue-bedside-lamp", "hue-filament-lamp"] },
      { id: "clock", label: "Smart alarm clock", x: 24.2, y: 47, options: ["echo-dot-clock", "echo-dot-5"] },
      { id: "headphones", label: "Headphones", x: 58, y: 33.3, options: ["sony-wh1000xm5", "jbl-tune-770nc"] },
      { id: "purifier", label: "Air purifier", x: 88.9, y: 52.9, options: ["xiaomi-air-purifier"] },
    ],
    poly: [[68, 55.1], [96.3, 45.3], [98.4, 76.4], [82.9, 85.6], [68, 81]],
    label: [83, 52],
  },
  {
    slug: "outdoor",
    index: "06",
    name: "Outdoor",
    tagline: "Take it outside.",
    description: "Security you can check from anywhere, and everything for a film night under the lights.",
    image: "/images/room-outdoor.jpg",
    tint: "#FBF0DC",
    slots: [
      { id: "camera", label: "Security camera", x: 84.9, y: 19.2, options: ["tapo-camera"] },
      { id: "doorbell", label: "Video doorbell", x: 80.5, y: 34.5, options: ["ring-doorbell"] },
      { id: "lights", label: "String lights", x: 41.4, y: 15.7, options: ["govee-string-lights"] },
      { id: "speaker", label: "Portable speaker", x: 44.9, y: 54.5, options: ["jbl-flip-6"] },
      { id: "projector", label: "Projector", x: 51.9, y: 55.1, options: ["xgimi-projector"] },
      { id: "drone", label: "Camera drone", x: 71.5, y: 65.8, options: ["dji-mini-3"] },
    ],
    poly: [[59.5, 20.3], [86.7, 14], [97.4, 15.8], [97.5, 39.8], [73.8, 49.9], [58.7, 47.5]],
    label: [78, 22.5],
  },
];

/**
 * The main house illustration. To use a different house image, replace the file (or change `src`),
 * set its pixel size here, then open the home page with `?calibrate` in the URL: click any point on
 * the house to read its coordinates, and paste them into HOUSE_HOTSPOTS and each room's `poly` / `label`.
 */
export const HOUSE_IMAGE = { src: "/images/house.jpg", width: 1448, height: 1086 };

/** Device hotspots on the main house illustration. */
export const HOUSE_HOTSPOTS: { room: string; product: string; x: number; y: number; desktopOnly?: boolean }[] = [
  { room: "home-office", product: "macbook-air-m3", x: 20.2, y: 30 },
  { room: "home-office", product: "sony-wh1000xm5", x: 10.7, y: 29.6, desktopOnly: true },
  { room: "gaming-room", product: "rog-strix-pc", x: 52.9, y: 29.2 },
  { room: "gaming-room", product: "nanoleaf-hexagons", x: 46.5, y: 22.3, desktopOnly: true },
  { room: "outdoor", product: "tapo-camera", x: 87.2, y: 18.1 },
  { room: "living-room", product: "samsung-tv-65", x: 13.8, y: 54.5 },
  { room: "living-room", product: "echo-dot-5", x: 22.3, y: 68.6, desktopOnly: true },
  { room: "living-room", product: "xiaomi-robot-vacuum", x: 9.9, y: 72.4 },
  { room: "kitchen", product: "samsung-family-hub", x: 42.6, y: 58.5, desktopOnly: true },
  { room: "kitchen", product: "delonghi-coffee", x: 49.2, y: 60.6 },
  { room: "kitchen", product: "philips-airfryer", x: 56, y: 62, desktopOnly: true },
  { room: "bedroom", product: "hue-starter-kit", x: 78.4, y: 57.2 },
  { room: "bedroom", product: "xiaomi-air-purifier", x: 95.4, y: 72.4 },
];

export const TRENDING_IDS = [
  "sony-wh1000xm5",
  "macbook-air-m3",
  "samsung-m7",
  "logitech-m650",
  "jbl-flip-6",
  "nintendo-switch",
  "delonghi-coffee",
  "tapo-camera",
];

export const getRoom = (slug: string): Room | undefined => ROOMS.find((r) => r.slug === slug);
export const roomProductIds = (room: Room): string[] => [...new Set(room.slots.flatMap((s) => s.options))];
export const roomsForProduct = (id: string): Room[] => ROOMS.filter((r) => roomProductIds(r).includes(id));
export const defaultSetup = (room: Room): Record<string, string> =>
  Object.fromEntries(room.slots.map((s) => [s.id, s.options[0]]));

export const formatJD = (n: number): string => `${n.toLocaleString("en-US")} JD`;
export const discountPct = (p: Product): number => (p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);

export const DELIVERY_FEE = 3;
export const FREE_DELIVERY_FROM = 50;
export const deliveryFor = (subtotal: number): number =>
  subtotal === 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;

export const CITIES = ["Amman", "Irbid", "Zarqa", "Aqaba", "Salt", "Madaba", "Jerash", "Karak"];

export function searchProducts(query: string): Product[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return PRODUCTS.filter((p) => `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q));
}
