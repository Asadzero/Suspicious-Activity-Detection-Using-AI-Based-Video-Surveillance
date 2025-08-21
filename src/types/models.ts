import * as blazeface from '@tensorflow-models/blazeface';
import * as poseDetection from '@tensorflow-models/pose-detection';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import * as bodySegmentation from '@tensorflow-models/body-segmentation';

export interface DetectionModels {
  faceDetector?: blazeface.BlazeFaceModel;
  poseDetector?: poseDetection.PoseDetector;
  objectDetector?: cocoSsd.ObjectDetection;
  segmentation?: bodySegmentation.BodySegmenter;
}