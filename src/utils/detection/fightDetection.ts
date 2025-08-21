import { Keypoint } from '@tensorflow-models/pose-detection';
import { calculateDistance, isValidKeypoint } from '../detectionUtils';
import { THRESHOLDS } from '../constants/thresholds';

interface FightingIndicator {
  score: number;
  confidence: number;
  details: string;
}

// Utility to calculate velocity and confidence
const calculateMotion = (
  points: { current: Keypoint | undefined; previous: Keypoint | undefined }[],
  velocityThreshold: number,
  timeInterval: number
) => {
  let maxVelocity = 0;
  let motionCount = 0;
  let totalConfidence = 0;
  let validMeasurements = 0;

  points.forEach(({ current, previous }) => {
    if (current && previous && isValidKeypoint(current) && isValidKeypoint(previous)) {
      const distance = calculateDistance(current, previous);
      const velocity = distance / timeInterval;

      if (velocity > velocityThreshold) {
        motionCount++;
        maxVelocity = Math.max(maxVelocity, velocity);
      }

      totalConfidence += current.score || 0;
      validMeasurements++;
    }
  });

  return {
    maxVelocity,
    motionCount,
    avgConfidence: validMeasurements > 0 ? totalConfidence / validMeasurements : 0,
  };
};

const detectPunchingMotion = (
  current: Keypoint[],
  previous: Keypoint[],
  timeInterval: number = 1 / 30
): FightingIndicator => {
  const wrists = ['left_wrist', 'right_wrist'].map(name => ({
    current: current.find(kp => kp.name === name),
    previous: previous.find(kp => kp.name === name),
  }));

  const { maxVelocity, motionCount, avgConfidence } = calculateMotion(
    wrists,
    THRESHOLDS.FIGHTING.VELOCITY,
    timeInterval
  );

  const score = motionCount > 0 ? Math.min(1, maxVelocity / (THRESHOLDS.FIGHTING.VELOCITY * 2)) : 0;

  return {
    score,
    confidence: avgConfidence,
    details: motionCount > 0 ? `Detected ${motionCount} punching motion(s)` : '',
  };
};

const detectKickingMotion = (
  current: Keypoint[],
  previous: Keypoint[],
  timeInterval: number = 1 / 30
): FightingIndicator => {
  const knees = ['left_knee', 'right_knee'].map(name => ({
    current: current.find(kp => kp.name === name),
    previous: previous.find(kp => kp.name === name),
  }));

  const { maxVelocity, motionCount, avgConfidence } = calculateMotion(
    knees,
    THRESHOLDS.FIGHTING.VELOCITY * 0.8,
    timeInterval
  );

  const score = motionCount > 0 ? Math.min(1, maxVelocity / (THRESHOLDS.FIGHTING.VELOCITY * 1.6)) : 0;

  return {
    score,
    confidence: avgConfidence,
    details: motionCount > 0 ? `Detected ${motionCount} kicking motion(s)` : '',
  };
};

const detectCloseProximity = (pose1: Keypoint[], pose2?: Keypoint[]): FightingIndicator => {
  if (!pose2) {
    return { score: 0, confidence: 0, details: '' };
  }

  const torso1 = pose1.find(kp => kp.name === 'nose');
  const torso2 = pose2.find(kp => kp.name === 'nose');

  if (!torso1 || !torso2 || !isValidKeypoint(torso1) || !isValidKeypoint(torso2)) {
    return { score: 0, confidence: 0, details: '' };
  }

  const distance = calculateDistance(torso1, torso2);
  const proximityScore = Math.max(0, 1 - distance / THRESHOLDS.FIGHTING.PROXIMITY_DISTANCE);

  return {
    score: proximityScore,
    confidence: Math.min(torso1.score || 0, torso2.score || 0),
    details: proximityScore > 0.5 ? 'Close proximity detected' : '',
  };
};

export const analyzeFightingBehavior = (
  currentPose: Keypoint[],
  previousPose: Keypoint[],
  otherPose?: Keypoint[]
): { isFighting: boolean; confidence: number; details: string[] } => {
  const punching = detectPunchingMotion(currentPose, previousPose);
  const kicking = detectKickingMotion(currentPose, previousPose);
  const proximity = detectCloseProximity(currentPose, otherPose);

  const details: string[] = [];
  let totalScore = 0;
  let validScores = 0;

  if (punching.score > 0) {
    totalScore += punching.score * 1.2; // Weight punching slightly higher
    validScores++;
    details.push(punching.details);
  }

  if (kicking.score > 0) {
    totalScore += kicking.score;
    validScores++;
    details.push(kicking.details);
  }

  if (proximity.score > 0.5) {
    totalScore += proximity.score;
    validScores++;
    details.push(proximity.details);
  }

  const confidence = validScores > 0 ? totalScore / validScores : 0;
  const isFighting = confidence > THRESHOLDS.FIGHTING.MIN_CONFIDENCE;

  return {
    isFighting,
    confidence,
    details: details.filter(Boolean),
  };
};
