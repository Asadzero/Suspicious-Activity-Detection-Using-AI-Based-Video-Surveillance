import { Keypoint } from '@tensorflow-models/pose-detection';
import { calculateDistance, calculateAngle } from '../mathUtils';
import { THRESHOLDS } from '../../constants/thresholds';

export interface PoseAnalysis {
  isAggressive: boolean;
  confidence: number;
  details: string[];
}

export const analyzePoseAggression = (keypoints: Keypoint[]): PoseAnalysis => {
  const analysis: PoseAnalysis = {
    isAggressive: false,
    confidence: 0,
    details: []
  };

  // Get relevant keypoints
  const nose = keypoints.find(kp => kp.name === 'nose');
  const leftShoulder = keypoints.find(kp => kp.name === 'left_shoulder');
  const rightShoulder = keypoints.find(kp => kp.name === 'right_shoulder');
  const leftElbow = keypoints.find(kp => kp.name === 'left_elbow');
  const rightElbow = keypoints.find(kp => kp.name === 'right_elbow');
  const leftWrist = keypoints.find(kp => kp.name === 'left_wrist');
  const rightWrist = keypoints.find(kp => kp.name === 'right_wrist');

  let aggressionScore = 0;
  let validFeatures = 0;

  // Check for raised arms
  if (leftShoulder && leftWrist && leftWrist.y < leftShoulder.y - 50) {
    aggressionScore += 0.4;
    analysis.details.push('Left arm raised');
    validFeatures++;
  }

  if (rightShoulder && rightWrist && rightWrist.y < rightShoulder.y - 50) {
    aggressionScore += 0.4;
    analysis.details.push('Right arm raised');
    validFeatures++;
  }

  // Check arm angles
  if (leftShoulder && leftElbow && leftWrist) {
    const leftArmAngle = calculateAngle(leftShoulder, leftElbow, leftWrist);
    if (leftArmAngle < 90) {
      aggressionScore += 0.3;
      analysis.details.push('Left arm bent aggressively');
      validFeatures++;
    }
  }

  if (rightShoulder && rightElbow && rightWrist) {
    const rightArmAngle = calculateAngle(rightShoulder, rightElbow, rightWrist);
    if (rightArmAngle < 90) {
      aggressionScore += 0.3;
      analysis.details.push('Right arm bent aggressively');
      validFeatures++;
    }
  }

  // Check forward lean
  if (nose && leftShoulder && rightShoulder) {
    const shoulderMidpoint = {
      x: (leftShoulder.x + rightShoulder.x) / 2,
      y: (leftShoulder.y + rightShoulder.y) / 2
    };
    const leanDistance = nose.x - shoulderMidpoint.x;
    if (Math.abs(leanDistance) > 30) {
      aggressionScore += 0.3;
      analysis.details.push('Forward aggressive stance');
      validFeatures++;
    }
  }

  if (validFeatures > 0) {
    analysis.confidence = aggressionScore / validFeatures;
    analysis.isAggressive = analysis.confidence > THRESHOLDS.FIGHTING.POSE_AGGRESSION;
  }

  return analysis;
};