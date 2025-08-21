import { useRef, useState, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import { useDetectionStore } from '@/store/detectionStore';
import { useModelLoader } from '@/hooks/useModelLoader';
import { useDetectionProcessor } from '@/hooks/useDetectionProcessor';
import { Detection, Stats, Severity } from '@/types/detection';

export const useSecurityMonitor = () => {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [alertActive, setAlertActive] = useState(false);
  const [alertLevel, setAlertLevel] = useState<Severity>('none');
  const [stats, setStats] = useState<Stats>({
    fighting: 0,
    theft: 0,
    fire: 0,
    suspicious: 0
  });

  const { loadModels, models } = useModelLoader();
  const { processFrame } = useDetectionProcessor(models);

  const toggleDetection = useCallback(() => {
    setIsDetecting(prev => !prev);
    setAlertActive(false);
    setDetections([]);
  }, []);

  useEffect(() => {
    if (isDetecting) {
      loadModels().then(() => {
        // Detection loop implementation
      });
    }
  }, [isDetecting, loadModels]);

  return {
    webcamRef,
    canvasRef,
    isDetecting,
    detections,
    alertActive,
    alertLevel,
    stats,
    toggleDetection
  };
};