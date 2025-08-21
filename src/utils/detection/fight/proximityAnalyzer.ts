import { Keypoint } from '@tensorflow-models/pose-detection';
import { calculateDistance } from '../mathUtils';
import { THRESHOLDS } from '../../constants/thresholds';

export interface ProximityAnalysis {
  isClose: boolean;
  confidence: number;
  details: string[];
}

export const analyzeProximity = (
  pose1: Keypoint[],
  pose2?: Keypoint[]
): ProximityAnalysis => {
  const analysis: ProximityAnalysis = {
    isClose: false,
    confidence: 0,
    details: []
  };

  if (!pose2 || pose2.length === 0) {
    return analysis;
  }

  const keypointPairs = [
    ['nose', 'nose'],
    ['left_shoulder', 'right_shoulder'],
    ['right_shoulder', 'left_shoulder']
  ];

  let totalDistance = 0;
  let validPairs = 0;
  let minDistance = Infinity;

  keypointPairs.forEach(([kp1Name, kp2Name]) => {
    const kp1 = pose1.find(kp => kp.name === kp1Name);
    const kp2 = pose2.find(kp => kp.name === kp2Name);

    if (kp1?.score && kp2?.score && 
        kp1.score > 0.5 && kp2.score > 0.5) {
      const distance = calculateDistance(kp1, kp2);
      totalDistance += distance;
      minDistance = Math.min(minDistance, distance);
      validPairs++;
    }
  });

  if (validPairs > 0) {
    const avgDistance = totalDistance / validPairs;
    analysis.isClose = minDistance < THRESHOLDS.FIGHTING.PROXIMITY_THRESHOLD;
    analysis.confidence = Math.max(0, 1 - (minDistance / THRESHOLDS.FIGHTING.PROXIMITY_THRESHOLD));

    if (analysis.isClose) {
      analysis.details.push(`Close proximity detected (${minDistance.toFixed(1)}px)`);
    }
  }

  return analysis;
};