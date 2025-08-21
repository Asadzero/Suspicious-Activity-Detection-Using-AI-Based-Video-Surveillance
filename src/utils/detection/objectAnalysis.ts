import { DetectedObject } from '@tensorflow-models/coco-ssd';
import { THRESHOLDS } from '../constants/thresholds';

interface ObjectAnalysis {
  isSuspicious: boolean;
  confidence: number;
  details: string;
}

const SUSPICIOUS_OBJECTS = new Set([
  'knife', 'scissors', 'bottle', 'cell phone', 'laptop', 'backpack',
  'suitcase', 'handbag', 'sports ball', 'baseball bat', 'umbrella'
]);

const DANGEROUS_OBJECTS = new Set(['knife', 'scissors', 'baseball bat']);

export const analyzeObjects = (objects: DetectedObject[]): ObjectAnalysis => {
  const suspiciousObjects = objects.filter(obj => 
    SUSPICIOUS_OBJECTS.has(obj.class.toLowerCase()) &&
    obj.score > THRESHOLDS.THEFT.MIN_CONFIDENCE
  );

  const dangerousObjects = suspiciousObjects.filter(obj =>
    DANGEROUS_OBJECTS.has(obj.class.toLowerCase())
  );

  const confidence = suspiciousObjects.length > 0
    ? Math.max(...suspiciousObjects.map(obj => obj.score))
    : 0;

  const details = [];
  if (dangerousObjects.length > 0) {
    details.push(`Dangerous items: ${dangerousObjects.map(obj => obj.class).join(', ')}`);
  }
  if (suspiciousObjects.length > dangerousObjects.length) {
    details.push(`Suspicious items: ${suspiciousObjects
      .filter(obj => !DANGEROUS_OBJECTS.has(obj.class.toLowerCase()))
      .map(obj => obj.class)
      .join(', ')}`);
  }

  return {
    isSuspicious: suspiciousObjects.length > 0,
    confidence,
    details: details.join('; ') || 'No suspicious objects detected'
  };
};