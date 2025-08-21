import { Keypoint } from '@tensorflow-models/pose-detection';
import { analyzePoseAggression } from './poseAnalyzer';
import { analyzeMotion } from './motionAnalyzer';
import { analyzeProximity } from './proximityAnalyzer';
import { THRESHOLDS } from '../../constants/thresholds';

export interface FightAnalysis {
  isFighting: boolean;
  isPunching: boolean;
  confidence: number;
  details: string[];
  severity: 'none' | 'low' | 'medium' | 'high';
}

export const detectFight = (
  currentPose: Keypoint[],
  previousPose: Keypoint[],
  previousVelocities: Map<string, number>,
  otherPose?: Keypoint[]
): FightAnalysis => {
  const poseAnalysis = analyzePoseAggression(currentPose);
  const motionAnalysis = analyzeMotion(currentPose, previousPose, previousVelocities);
  const proximityAnalysis = analyzeProximity(currentPose, otherPose);

  const analysis: FightAnalysis = {
    isFighting: false,
    isPunching: motionAnalysis.isPunching,
    confidence: 0,
    details: [],
    severity: 'none'
  };

  // Combine all analysis results
  let totalScore = 0;
  let validAnalyses = 0;

  if (poseAnalysis.isAggressive) {
    totalScore += poseAnalysis.confidence * 1.2; // Weight aggressive poses higher
    validAnalyses++;
    analysis.details.push(...poseAnalysis.details);
  }

  if (motionAnalysis.isViolent || motionAnalysis.isPunching) {
    totalScore += motionAnalysis.confidence * 1.8; // Increased weight for violent motion
    validAnalyses++;
    analysis.details.push(...motionAnalysis.details);
  }

  if (proximityAnalysis.isClose) {
    totalScore += proximityAnalysis.confidence;
    validAnalyses++;
    analysis.details.push(...proximityAnalysis.details);
  }

  if (validAnalyses > 0) {
    analysis.confidence = totalScore / validAnalyses;
    analysis.isFighting = analysis.isPunching || analysis.confidence > THRESHOLDS.FIGHTING.MIN_CONFIDENCE;

    // Determine severity - higher severity for punching
    if (analysis.isPunching || analysis.confidence > 0.8) {
      analysis.severity = 'high';
    } else if (analysis.confidence > 0.6) {
      analysis.severity = 'medium';
    } else if (analysis.confidence > THRESHOLDS.FIGHTING.MIN_CONFIDENCE) {
      analysis.severity = 'low';
    }
  }

  return analysis;
};