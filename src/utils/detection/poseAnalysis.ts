import { Keypoint } from '@tensorflow-models/pose-detection';
import { calculateBodyAngle, isValidKeypoint } from '../detectionUtils';

export const analyzePoseAggression = (pose: Keypoint[]): number => {
  let aggressionScore = 0;
  let validMeasurements = 0;

  // Analyze arm positions
  const shoulders = ['left_shoulder', 'right_shoulder'].map(name => 
    pose.find(kp => kp.name === name)
  ).filter(isValidKeypoint);

  const elbows = ['left_elbow', 'right_elbow'].map(name => 
    pose.find(kp => kp.name === name)
  ).filter(isValidKeypoint);

  const wrists = ['left_wrist', 'right_wrist'].map(name => 
    pose.find(kp => kp.name === name)
  ).filter(isValidKeypoint);

  // Check for raised arms
  wrists.forEach((wrist, i) => {
    if (wrist && shoulders[i] && wrist.y < shoulders[i].y - 50) {
      aggressionScore += 0.4;
      validMeasurements++;
    }
  });

  // Analyze arm angles
  for (let i = 0; i < Math.min(shoulders.length, elbows.length, wrists.length); i++) {
    if (shoulders[i] && elbows[i] && wrists[i]) {
      const armAngle = calculateBodyAngle(shoulders[i], elbows[i], wrists[i]);
      if (armAngle < 90) {
        aggressionScore += 0.3;
      } else if (armAngle < 120) {
        aggressionScore += 0.2;
      }
      validMeasurements++;
    }
  }

  // Check body orientation
  const nose = pose.find(kp => kp.name === 'nose');
  const neck = pose.find(kp => kp.name === 'neck');
  const hip = pose.find(kp => kp.name === 'hip');

  if (nose && neck && hip && isValidKeypoint(nose) && isValidKeypoint(neck) && isValidKeypoint(hip)) {
    const bodyAngle = calculateBodyAngle(nose, neck, hip);
    if (bodyAngle > 30) {
      aggressionScore += 0.4;
    } else if (bodyAngle > 15) {
      aggressionScore += 0.2;
    }
    validMeasurements++;
  }

  // Check for rapid head movement
  if (nose && isValidKeypoint(nose)) {
    const headVelocity = Math.abs(nose.x - (pose.find(kp => kp.name === 'nose')?.x || 0));
    if (headVelocity > 20) {
      aggressionScore += 0.3;
      validMeasurements++;
    }
  }

  return validMeasurements > 0 ? aggressionScore / validMeasurements : 0;
};