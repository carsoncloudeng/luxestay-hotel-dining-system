
import React, { useEffect, useRef, useState } from 'react';

interface QRScannerProps {
  onScan: (tableId: number) => void;
  onCancel: () => void;
}

export const QRScanner: React.FC<QRScannerProps> = ({ onScan, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isFlashOn, setIsFlashOn] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [manualTableId, setManualTableId] = useState('');

  useEffect(() => {
    async function setupCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasPermission(true);

        const track = stream.getVideoTracks()[0];
        const capabilities = track.getCapabilities() as any;
        if (capabilities.torch) {
          setTorchSupported(true);
        }
        
      } catch (err) {
        setHasPermission(false);
      }
    }
    setupCamera();
    
    return () => {
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
      }
    };
  }, []);

  const toggleFlash = async () => {
    const stream = videoRef.current?.srcObject as MediaStream;
    const track = stream?.getVideoTracks()[0];
    if (track && torchSupported) {
      try {
        await (track as any).applyConstraints({
          advanced: [{ torch: !isFlashOn }]
        });
        setIsFlashOn(!isFlashOn);
      } catch (err) {
        console.error("Flash toggle failed", err);
      }
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = parseInt(manualTableId);
    if (!isNaN(id) && id > 0) {
      onScan(id);
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-[200] flex flex-col items-center justify-center">
      <div className="absolute inset-0 opacity-40">
        <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-8 w-full px-8 max-w-md">
        <div className="relative w-64 h-64">
          <div className="absolute inset-0 border-2 border-indigo-500 rounded-3xl animate-pulse"></div>
          <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-white rounded-tl-xl"></div>
          <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white rounded-tr-xl"></div>
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white rounded-bl-xl"></div>
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-white rounded-br-xl"></div>
          <div className="absolute top-0 left-2 right-2 h-1 bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.8)] animate-[scan_2s_ease-in-out_infinite]"></div>
        </div>

        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-2">Position Table QR Code</h2>
          <p className="text-slate-400 text-sm">Align the code within the frame or use the manual entry below</p>
        </div>

        <div className="w-full bg-white/5 backdrop-blur-md p-6 rounded-[2rem] border border-white/10 space-y-4">
          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <input 
              type="number" 
              placeholder="Table No. (1-50)" 
              value={manualTableId}
              onChange={(e) => setManualTableId(e.target.value)}
              className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
            <button 
              type="submit"
              className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-500 transition-all"
            >
              Enter
            </button>
          </form>
          <div className="flex gap-2">
            <button 
              onClick={() => onScan(50)}
              className="flex-1 py-3 bg-white/10 text-white border border-white/20 rounded-xl font-bold text-xs hover:bg-white/20 transition-all"
            >
              Fallback: Table 50
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {torchSupported && (
            <button 
              onClick={toggleFlash}
              className={`flex items-center gap-3 px-6 py-3 backdrop-blur-md border rounded-2xl font-bold transition-all active:scale-95 ${
                isFlashOn 
                ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30 shadow-lg shadow-yellow-500/10' 
                : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
              }`}
            >
              <svg className={`w-6 h-6 transition-transform ${isFlashOn ? 'scale-110' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>{isFlashOn ? 'On' : 'Off'}</span>
            </button>
          )}

          <button 
            onClick={onCancel}
            className="px-8 py-3 bg-white/10 backdrop-blur-md text-white border border-white/20 rounded-2xl font-bold hover:bg-white/20 transition-all active:scale-95"
          >
            Cancel
          </button>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes scan {
          0%, 100% { top: 5%; }
          50% { top: 95%; }
        }
      `}} />
    </div>
  );
};
