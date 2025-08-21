import { useState, useCallback } from 'react';
import { ModelLoader } from '@/utils/ml/modelLoader';
import { useDetectionStore } from '@/store/detectionStore';

export const useModelLoader = () => {
  const [isLoading, setIsLoading] = useState(false);
  const setModelLoadingProgress = useDetectionStore(state => state.setModelLoadingProgress);
  const modelLoader = ModelLoader.getInstance();

  const loadModels = useCallback(async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    try {
      const models = await modelLoader.loadModels(progress => {
        setModelLoadingProgress(progress * 100);
      });
      await modelLoader.warmupModels();
      return models;
    } catch (error) {
      console.error('Failed to load models:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [setModelLoadingProgress]);

  return {
    loadModels,
    models: modelLoader.getModels(),
    isLoading
  };
};