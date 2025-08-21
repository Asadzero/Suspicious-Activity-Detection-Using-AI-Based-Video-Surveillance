import { Keypoint } from '@tensorflow-models/pose-detection';
import { calculateVelocity, calculateAcceleration, calculateDistance, calculateAngle } from '../mathUtils';
import { THRESHOLDS } from '../../constants/thresholds';

export interface MotionAnalysis {
  isViolent: boolean;
  isPunching: boolean;
  confidence: number;
  details: string[];
  velocities: Map<string, number>;
}

const detectPunchingMotion = (
  current: Keypoint[],
  previous: Keypoint[],
  velocities: Map<string, number>
): { isPunching: boolean; confidence: number; details: string[] } => {
  const result = { isPunching: false, confidence: 0, details: [] };
  
  ['left', 'right'].forEach(side => {
    const wrist = current.find(kp => kp.name === `${side}_wrist`);
    const elbow = current.find(kp => kp.name === `${side}_elbow`);
    const shoulder = current.find(kp => kp.name === `${side}_shoulder`);
    
    const prevWrist = previous.find(kp => kp.name === `${side}_wrist`);
    const prevElbow = previous.find(kp => kp.name === `${side}_elbow`);
    
    if (wrist?.score && prevWrist?.score && elbow?.score && shoulder?.score &&
        wrist.score > 0.5 && prevWrist.score > 0.5) {
      // Calculate velocities and accelerations
      const wristVelocity = calculateVelocity(wrist, prevWrist);
      const prevVelocity = velocities.get(`${side}_wrist`) || 0;
      const acceleration = calculateAcceleration(wristVelocity, prevVelocity);
      
      // Check arm extension
      const shoulderToWristDist = calculateDistance(shoulder, wrist);
      const shoulderToElbowDist = calculateDistance(shoulder, elbow);
      const isExtended = shoulderToWristDist > shoulderToElbowDist * THRESHOLDS.FIGHTING.ARM_EXTENSION_RATIO;
      
      // Check arm angle for punch-like motion
      const armAngle = calculateAngle(shoulder, elbow, wrist);
      const isPunchingAngle = armAngle > 150; // Nearly straight arm
      
      // Check forward motion
      const isForwardMotion = prevWrist && prevElbow &&
        (wrist.x - prevWrist.x) * (shoulder.x > wrist.x ? 1 : -1) > 0;
      
      if (wristVelocity > THRESHOLDS.FIGHTING.PUNCH_VELOCITY && 
          acceleration > THRESHOLDS.FIGHTING.PUNCH_ACCELERATION &&
          isExtended &&
          isPunchingAngle &&
          isForwardMotion) {
        result.isPunching = true;
        const punchConfidence = Math.min(1, 
          (wristVelocity / THRESHOLDS.FIGHTING.PUNCH_VELOCITY) * 0.4 +
          (acceleration / THRESHOLDS.FIGHTING.PUNCH_ACCELERATION) * 0.3 +
          (isExtended ? 0.3 : 0));
        result.confidence = Math.max(result.confidence, punchConfidence);
        result.details.push(`${side.charAt(0).toUpperCase() + side.slice(1)} hand punch detected`);
      }
    }
  });
  
  return result;
};

export const analyzeMotion = (
  currentPose: Keypoint[],
  previousPose: Keypoint[],
  previousVelocities: Map<string, number>
): MotionAnalysis => {
  const analysis: MotionAnalysis = {
    isViolent: false,
    isPunching: false,
    confidence: 0,
    details: [],
    velocities: new Map()
  };

  if (!previousPose.length || currentPose.length === 0) {
    return analysis;
  }

  // Detect punching motion with enhanced detection
  const punchAnalysis = detectPunchingMotion(currentPose, previousPose, previousVelocities);
  if (punchAnalysis.isPunching) {
    analysis.isPunching = true;
    analysis.isViolent = true;
    analysis.confidence = Math.max(analysis.confidence, punchAnalysis.confidence);
    analysis.details.push(...punchAnalysis.details);
  }

  // Analyze general violent motion
  const keypoints = [
    'left_wrist',
    'right_wrist',
    'left_elbow',
    'right_elbow',
    'left_shoulder',
    'right_shoulder'
  ];

  let totalVelocity = 0;
  let maxVelocity = 0;
  let validPoints = 0;

  keypoints.forEach(keypointName => {
    const current = currentPose.find(kp => kp.name === keypointName);
    const previous = previousPose.find(kp => kp.name === keypointName);

    if (current?.score && previous?.score && 
        current.score > 0.5 && previous.score > 0.5) {
      const velocity = calculateVelocity(current, previous);
      const previousVelocity = previousVelocities.get(keypointName) || 0;
      const acceleration = calculateAcceleration(velocity, previousVelocity);

      analysis.velocities.set(keypointName, velocity);

      if (velocity > THRESHOLDS.FIGHTING.VELOCITY) {
        totalVelocity += velocity;
        maxVelocity = Math.max(maxVelocity, velocity);
        validPoints++;

        if (acceleration > THRESHOLDS.FIGHTING.ACCELERATION) {
          analysis.details.push(`Rapid ${keypointName.replace('_', ' ')} movement`);
        }
      }
    }
  });

  if (validPoints > 0) {
    const averageVelocity = totalVelocity / validPoints;
    const motionConfidence = Math.min(1, averageVelocity / (THRESHOLDS.FIGHTING.VELOCITY * 2));
    analysis.confidence = Math.max(analysis.confidence, motionConfidence);
    analysis.isViolent = analysis.isViolent || (maxVelocity > THRESHOLDS.FIGHTING.VELOCITY && 
                        motionConfidence > THRESHOLDS.FIGHTING.MIN_CONFIDENCE);
  }

  return analysis;
};