import { useCallback } from 'react';
import { DetectionModels } from '@/types/models';
import { processDetections } from '@/utils/detection/detectionProcessor';
import { drawDetections } from '@/utils/detection/detectionRenderer';
import { useDetectionStore } from '@/store/detectionStore';

export const useDetectionProcessor = (models: DetectionModels) => {
  const updateDetections = useDetectionStore(state => state.addDetection);
  const updateStats = useDetectionStore(state => state.updateStats);
  const setAlertStatus = useDetectionStore(state => state.setAlertStatus);

  const processFrame = useCallback(async (
    video: HTMLVideoElement,
    canvas: HTMLCanvasElement
  ) => {
    if (!models.faceDetector || !models.poseDetector || !models.objectDetector) {
      return;
    }

    const detections = await processDetections(video, models);
    drawDetections(canvas, detections);

    if (detections.activity.type !== 'normal') {
      updateDetections({
        timestamp: Date.now(),
        type: detections.activity.type,
        confidence: detections.activity.confidence,
        details: detections.activity.details,
        severity: detections.activity.severity
      });

      updateStats(detections.activity.type);
      setAlertStatus(true, detections.activity.severity);
    } else {
      setAlertStatus(false, 'none');
    }
  }, [models, updateDetections, updateStats, setAlertStatus]);

  return { processFrame };
};