import { DetectionModels } from '@/types/models';
import { ActivityAnalysis } from '@/types/detection';
import { analyzeActivity } from './activityAnalysis';
import { DetectionResult } from '@/types/detection';

export const processDetections = async (
  video: HTMLVideoElement,
  models: DetectionModels
): Promise<DetectionResult> => {
  const [faces, poses, objects] = await Promise.all([
    models.faceDetector?.estimateFaces(video, false),
    models.poseDetector?.estimatePoses(video),
    models.objectDetector?.detect(video)
  ]);

  const activity = analyzeActivity(
    poses?.[0]?.keypoints || [],
    objects || [],
    faces || []
  );

  return {
    faces: faces || [],
    poses: poses || [],
    objects: objects || [],
    activity
  };
};