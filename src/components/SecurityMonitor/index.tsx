import React from 'react';
import { useSecurityMonitor } from './useSecurityMonitor';
import VideoFeed from './VideoFeed';
import DetectionOverlay from './DetectionOverlay';
import MonitoringControls from './MonitoringControls';
import { ActivityLog, DetectionStats, SystemStatus } from '../monitoring';

const SecurityMonitor: React.FC = () => {
  const {
    webcamRef,
    canvasRef,
    isDetecting,
    detections,
    alertActive,
    alertLevel,
    stats,
    toggleDetection
  } = useSecurityMonitor();

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <MonitoringControls 
          isDetecting={isDetecting} 
          onToggle={toggleDetection} 
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 relative">
            <VideoFeed 
              webcamRef={webcamRef} 
              canvasRef={canvasRef} 
              alertActive={alertActive}
              alertLevel={alertLevel}
            />
            <DetectionOverlay 
              alertActive={alertActive} 
              alertLevel={alertLevel} 
            />
          </div>

          <div className="space-y-6">
            <ActivityLog detections={detections} />
            <DetectionStats stats={stats} />
            <SystemStatus 
              isDetecting={isDetecting} 
              alertLevel={alertLevel} 
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityMonitor;