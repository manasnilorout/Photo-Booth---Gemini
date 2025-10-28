
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { CameraIcon } from './icons';

interface CameraViewProps {
  onCapture: (imageDataUrl: string) => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setStream(mediaStream);
      setError(null);
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("Could not access camera. Please enable permissions and refresh.");
    }
  }, []);

  useEffect(() => {
    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const imageDataUrl = canvas.toDataURL('image/jpeg');
        onCapture(imageDataUrl);
      }
    }
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4 relative">
      <h2 className="text-2xl md:text-3xl font-bold text-center mb-4 bg-black/50 px-4 py-2 rounded-lg">Capture a Photo</h2>
      <div className="w-full max-w-2xl aspect-square rounded-2xl overflow-hidden shadow-2xl bg-gray-800 border-2 border-purple-500 relative">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className="w-full h-full object-cover"
        />
        {error && <div className="absolute inset-0 bg-black/70 flex items-center justify-center text-red-400 p-4 text-center">{error}</div>}
      </div>
      <button
        onClick={handleCapture}
        disabled={!!error}
        className="mt-8 flex items-center justify-center w-20 h-20 rounded-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-500 disabled:cursor-not-allowed text-white transition-all duration-300 transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-purple-400 shadow-lg"
        aria-label="Capture photo"
      >
        <CameraIcon className="w-10 h-10" />
      </button>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default CameraView;
