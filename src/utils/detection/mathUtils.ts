import { Keypoint } from '@tensorflow-models/pose-detection';

export const calculateDistance = (
  point1: { x: number; y: number },
  point2: { x: number; y: number }
): number => {
  return Math.sqrt(
    Math.pow(point2.x - point1.x, 2) + 
    Math.pow(point2.y - point1.y, 2)
  );
};

export const calculateVelocity = (
  current: Keypoint,
  previous: Keypoint,
  timeInterval: number = 1/30
): number => {
  const distance = calculateDistance(current, previous);
  return distance / timeInterval;
};

export const calculateAcceleration = (
  currentVelocity: number,
  previousVelocity: number,
  timeInterval: number = 1/30
): number => {
  return (currentVelocity - previousVelocity) / timeInterval;
};

export const calculateAngle = (
  point1: Keypoint,
  point2: Keypoint,
  point3: Keypoint
): number => {
  const vector1 = {
    x: point1.x - point2.x,
    y: point1.y - point2.y
  };

  const vector2 = {
    x: point3.x - point2.x,
    y: point3.y - point2.y
  };

  const dotProduct = vector1.x * vector2.x + vector1.y * vector2.y;
  const magnitude1 = Math.sqrt(vector1.x * vector1.x + vector1.y * vector1.y);
  const magnitude2 = Math.sqrt(vector2.x * vector2.x + vector2.y * vector2.y);

  const angleRadians = Math.acos(dotProduct / (magnitude1 * magnitude2));
  return angleRadians * (180 / Math.PI);
};