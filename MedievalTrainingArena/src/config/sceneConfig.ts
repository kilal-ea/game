/**
 * Ø¥Ø¹Ø¯Ø§Ø¯Ø§Øª Ù…Ø±ÙƒØ²ÙŠØ© Ù„Ù„Ù…Ø´Ù‡Ø¯ â€” ØªÙØ³ØªØ®Ø¯Ù… Ø¹Ø¨Ø± Ø¬Ù…ÙŠØ¹ Ù…ÙƒÙˆÙ†Ø§Øª Ø§Ù„Ø­Ù„Ø¨Ø© ÙˆØ§Ù„Ø¨ÙŠØ¦Ø©.
 * ØªØ¹Ø¯ÙŠÙ„ Ù‡Ø°Ù‡ Ø§Ù„Ù‚ÙŠÙ… ÙŠØ¹ÙŠØ¯ Ø¶Ø¨Ø· Ø§Ù„Ù…Ø´Ù‡Ø¯ Ø¨Ø§Ù„ÙƒØ§Ù…Ù„ Ø¯ÙˆÙ† Ø§Ù„Ø­Ø§Ø¬Ø© Ù„Ù…Ø³ Ø£ÙŠ Ù…ÙƒÙˆÙ‘Ù†.
 */
export const SCENE_CONFIG = {
  /** Ø£Ø¨Ø¹Ø§Ø¯ Ø³Ø§Ø­Ø© Ø§Ù„ØªØ¯Ø±ÙŠØ¨ (Ù…Ø±Ø¨Ø¹Ø©) */
  arena: {
    size: 20,               // Ø·ÙˆÙ„ Ø¶Ù„Ø¹ Ø§Ù„Ø³Ø§Ø­Ø© (Ø¨Ø§Ù„Ù…ØªØ±)
    groundThickness: 0.2,   // Ø³Ù…Ø§ÙƒØ© Ø§Ù„Ø£Ø±Ø¶ÙŠØ©
    fenceHeight: 1.4,       // Ø§Ø±ØªÙØ§Ø¹ Ø§Ù„Ø³ÙŠØ§Ø¬ Ø§Ù„Ø®Ø´Ø¨ÙŠ
    fencePostSpacing: 2.5,  // Ø§Ù„Ù…Ø³Ø§ÙØ© Ø¨ÙŠÙ† Ø£Ø¹Ù…Ø¯Ø© Ø§Ù„Ø³ÙŠØ§Ø¬
    gateWidth: 3,           // Ø¹Ø±Ø¶ Ø§Ù„Ø¨ÙˆØ§Ø¨Ø©
  },

  /** Ù…ÙˆØ¶Ø¹ Ø§Ù„Ø¯Ù…ÙŠØ© ÙˆÙ‚ÙŠØ§Ø³Ø§ØªÙ‡Ø§ */
  dummy: {
    position: [0, 0, 0] as [number, number, number],
    totalHeight: 1.8,       // Ø§Ø±ØªÙØ§Ø¹ Ø§Ù„Ø¯Ù…ÙŠØ© + Ø§Ù„Ø¯Ø¹Ø§Ù…Ø© Ø§Ù„Ù†Ù‡Ø§Ø¦ÙŠ
  },

  /** Ø¥Ø¹Ø¯Ø§Ø¯Ø§Øª Ø§Ù„ÙƒØ§Ù…ÙŠØ±Ø§ */
  camera: {
    fov: 50,
    position: [7, 4.5, 7] as [number, number, number],
    target: [0, 1, 0] as [number, number, number],
    minDistance: 3.5,
    maxDistance: 12,
    maxPolarAngle: Math.PI / 2.05, // ÙŠÙ…Ù†Ø¹ Ø§Ù„ÙƒØ§Ù…ÙŠØ±Ø§ Ù…Ù† Ø§Ù„Ù‡Ø¨ÙˆØ· ØªØ­Øª Ù…Ø³ØªÙˆÙ‰ Ø§Ù„Ø£Ø±Ø¶
  },

  /** Ø¥Ø¹Ø¯Ø§Ø¯Ø§Øª Ø§Ù„Ø¥Ø¶Ø§Ø¡Ø© */
  lighting: {
    ambientIntensity: 0.45,
    sunIntensity: 2.2,
    sunPosition: [25, 35, 20] as [number, number, number],
    shadowMapSize: 2048,
  },

  /** Ù„ÙˆØ­Ø© Ø£Ù„ÙˆØ§Ù† Ø§Ù„Ø¨ÙŠØ¦Ø© (Hex) */
  colors: {
    sky:       '#8fb4d8',
    ground:    '#5a4a35',
    wood:      '#6b4f2e',
    woodDark:  '#4a3620',
    straw:     '#c8a961',
    stone:     '#7a7568',
  },
} as const;

export type SceneConfig = typeof SCENE_CONFIG;
