export const THRESHOLDS = {
  FIGHTING: {
    VELOCITY: 10, // Further lowered for better sensitivity
    ACCELERATION: 200, // Lowered for quicker response
    MIN_CONFIDENCE: 0.3, // Lowered to catch more potential fights
    POSE_AGGRESSION: 0.35,
    SUSTAINED_DURATION: 150, // Reduced for faster detection
    PROXIMITY_THRESHOLD: 250, // Increased for better range
    PUNCH_VELOCITY: 8, // Lowered for better punch detection
    PUNCH_ACCELERATION: 150, // Adjusted for more sensitive punch detection
    ARM_EXTENSION_RATIO: 1.2 // New threshold for punch extension
  },
  THEFT: {
    VELOCITY: 25,
    PROXIMITY: 60,
    MIN_CONFIDENCE: 0.5,
    SUSPICIOUS_DURATION: 1500
  },
  FIRE: {
    MIN_CONFIDENCE: 0.55,
    THERMAL_OBJECTS: ['oven', 'tv', 'laptop', 'cell phone', 'microwave', 'toaster'],
    SMOKE_INDICATORS: ['bottle', 'cup', 'wine glass', 'vase']
  },
  SUSPICIOUS: {
    VELOCITY: 20,
    MIN_CONFIDENCE: 0.4,
    LOITERING_TIME: 4000
  }
};