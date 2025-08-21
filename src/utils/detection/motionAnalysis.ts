import { Keypoint } from '@tensorflow-models/pose-detection';
import { calculateDistance } from '../detectionUtils';
import { THRESHOLDS } from '../constants/thresholds';

interface JointVelocity {
  velocity: number;
  acceleration: number;
  confidence: number;
}

export const analyzeJointVelocities = (
  current: Keypoint[],
  previous: Keypoint[],
  previousVelocities: { [key: string]: number }
): { [key: string]: JointVelocity } => {
  const velocities: { [key: string]: JointVelocity } = {};
  const timeInterval = 1/30; // Assuming 30fps

  current.forEach(currentPoint => {
    if (!currentPoint.name || !currentPoint.score) return;

    const previousPoint = previous.find(p => p.name === currentPoint.name);
    if (!previousPoint || !previousPoint.score) return;

    const distance = calculateDistance(currentPoint, previousPoint);
    const velocity = distance / timeInterval;
    const previousVelocity = previousVelocities[currentPoint.name] || 0;
    const acceleration = (velocity - previousVelocity) / timeInterval;

    velocities[currentPoint.name] = {
      velocity,
      acceleration,
      confidence: currentPoint.score
    };
  });

  return velocities;
};

export const detectRapidMovement = (
  velocities: { [key: string]: JointVelocity },
  threshold: number = THRESHOLDS.FIGHTING.VELOCITY
): boolean => {
  return Object.values(velocities).some(v => 
    v.velocity > threshold && v.confidence > THRESHOLDS.FIGHTING.MIN_CONFIDENCE
  );
};

export const detectSustainedMovement = (
  velocities: { [key: string]: JointVelocity },
  duration: number,
  threshold: number = THRESHOLDS.FIGHTING.VELOCITY * 0.7
): boolean => {
  const sustainedJoints = Object.values(velocities).filter(v =>
    v.velocity > threshold && v.confidence > THRESHOLDS.FIGHTING.MIN_CONFIDENCE
  );
  return sustainedJoints.length >= 2 && duration > THRESHOLDS.FIGHTING.SUSTAINED_DURATION;
};