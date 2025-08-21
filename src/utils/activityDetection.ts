import { Keypoint } from '@tensorflow-models/pose-detection';
import { DetectedObject } from '@tensorflow-models/coco-ssd';
import { ActivityAnalysis } from './detectionTypes';
import { THRESHOLDS } from './constants/thresholds';
import { analyzePoseAggression } from './detection/poseAnalysis';
import { analyzeJointVelocities, detectRapidMovement, detectSustainedMovement } from './detection/motionAnalysis';
import { analyzeObjects } from './detection/objectAnalysis';
import { analyzeFightingBehavior } from './detection/fightDetection';

export const analyzeActivity = (
  currentPose: Keypoint[],
  previousPose: Keypoint[],
  objects: DetectedObject[],
  previousVelocities: { [key: string]: number },
  lastSuspiciousTime: { current: number }
): ActivityAnalysis => {
  if (!previousPose.length || currentPose.length === 0) {
    return {
      type: 'normal',
      confidence: 0,
      details: 'Initializing detection...',
      severity: 'none'
    };
  }

  // Analyze joint velocities
  const jointVelocities = analyzeJointVelocities(currentPose, previousPose, previousVelocities);
  const hasRapidMovement = detectRapidMovement(jointVelocities);
  const hasSustainedMovement = detectSustainedMovement(
    jointVelocities,
    Date.now() - lastSuspiciousTime.current
  );

  // Analyze fighting behavior
  const fightAnalysis = analyzeFightingBehavior(currentPose, previousPose);

  // Analyze pose aggression
  const aggressionScore = analyzePoseAggression(currentPose);

  // Analyze objects
  const objectAnalysis = analyzeObjects(objects);

  // Determine activity type and severity
  let type: ActivityAnalysis['type'] = 'normal';
  let confidence = 0;
  let details = '';
  let severity: ActivityAnalysis['severity'] = 'none';

  if (fightAnalysis.isFighting && (hasRapidMovement || hasSustainedMovement)) {
    type = 'fighting';
    confidence = Math.min(0.95, (fightAnalysis.confidence * 0.6 + aggressionScore * 0.4));
    details = fightAnalysis.details.join('; ');
    severity = confidence > 0.8 ? 'high' : 'medium';
  } else if (objectAnalysis.isSuspicious && hasRapidMovement) {
    type = 'theft';
    confidence = Math.min(0.95, objectAnalysis.confidence);
    details = objectAnalysis.details;
    severity = confidence > 0.8 ? 'high' : 'medium';
  } else if (hasRapidMovement || aggressionScore > THRESHOLDS.FIGHTING.POSE_AGGRESSION * 0.7) {
    type = 'Normal';
    confidence = Math.min(0.95, Math.max(aggressionScore, 
      Math.max(...Object.values(jointVelocities).map(v => v.confidence))));
    details = 'Normal movement patterns detected';
    severity = 'low';
  }

  // Update previous velocities for next frame
  Object.entries(jointVelocities).forEach(([joint, data]) => {
    previousVelocities[joint] = data.velocity;
  });

  return {
    type,
    confidence,
    details,
    severity
  };
};