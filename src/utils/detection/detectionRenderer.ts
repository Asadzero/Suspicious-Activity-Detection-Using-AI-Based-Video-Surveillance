import { DetectionResult } from '@/types/detection';

export const drawDetections = (
  canvas: HTMLCanvasElement,
  detections: DetectionResult
) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  const alertColor = getAlertColor(detections.activity.severity);
  ctx.strokeStyle = alertColor;
  ctx.lineWidth = 2;

  drawFaces(ctx, detections.faces);
  drawPoses(ctx, detections.poses);
  drawObjects(ctx, detections.objects);
};

const getAlertColor = (severity: string): string => {
  switch (severity) {
    case 'high': return '#ef4444';
    case 'medium': return '#f97316';
    case 'low': return '#eab308';
    default: return '#22c55e';
  }
};