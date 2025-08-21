import React from 'react';
import Webcam from 'react-webcam';
import { Severity } from '@/types/detection';

interface VideoFeedProps {
  webcamRef: React.RefObject<Webcam>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  alertActive: boolean;
  alertLevel: Severity;
}

const VideoFeed: React.FC<VideoFeedProps> = ({
  webcamRef,
  canvasRef,
  alertActive,
  alertLevel
}) => {
  const getOverlayClass = () => {
    if (!alertActive) return 'bg-emerald-500/10';
    return {
      high: 'bg-red-500/10',
      medium: 'bg-orange-500/10',
      low: 'bg-yellow-500/10',
      none: 'bg-emerald-500/10'
    }[alertLevel];
  };

  return (
    <div className="relative aspect-video bg-gray-800 rounded-lg overflow-hidden">
      <Webcam
        ref={webcamRef}
        className="absolute inset-0 w-full h-full object-cover"
        mirrored={false}
      />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        width={640}
        height={480}
      />
      <div className={`absolute inset-0 ${getOverlayClass()} transition-colors duration-300`} />
    </div>
  );
};

export default VideoFeed;