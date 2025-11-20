import React, { useRef, useState, useCallback } from 'react';
import { Camera, RefreshCw, Check, Image as ImageIcon, X } from 'lucide-react';

interface CameraCaptureProps {
  onCapture: (base64: string) => void;
  instruction?: string;
  overlay?: React.ReactNode;
  allowUpload?: boolean;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, instruction, overlay, allowUpload = true }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [streaming, setStreaming] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setStreaming(true);
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      // If camera fails, we don't alert immediately to allow upload fallback
    }
  }, []);

  const takePhoto = useCallback(() => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
        stopStream();
      }
    }
  }, []);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCapturedImage(reader.result as string);
        stopStream();
      };
      reader.readAsDataURL(file);
    }
  };

  const stopStream = () => {
    if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        setStreaming(false);
    }
  };

  const confirmPhoto = () => {
    if (capturedImage) {
      const base64 = capturedImage.split(',')[1]; 
      onCapture(base64);
    }
  };

  const retake = () => {
    setCapturedImage(null);
    startCamera();
  };

  React.useEffect(() => {
    if (!capturedImage) {
      startCamera();
    }
    return () => {
       stopStream();
    };
  }, [startCamera, capturedImage]);

  return (
    <div className="relative w-full h-full flex flex-col bg-black">
       {/* Viewport */}
       <div className="relative flex-1 overflow-hidden flex items-center justify-center bg-gray-900">
         {!capturedImage ? (
           <video 
             ref={videoRef} 
             autoPlay 
             playsInline 
             muted
             className="absolute inset-0 w-full h-full object-cover"
           />
         ) : (
           <img 
             src={capturedImage} 
             alt="Captured" 
             className="absolute inset-0 w-full h-full object-contain bg-black" 
           />
         )}
         
         {/* Overlay Guide/AR Elements */}
         {overlay}

         {/* Instruction Text */}
         {instruction && !capturedImage && (
            <div className="absolute top-8 left-0 right-0 text-center px-4 pointer-events-none">
                <span className="bg-black/50 text-white px-4 py-2 rounded-full text-sm backdrop-blur-sm">
                    {instruction}
                </span>
            </div>
         )}
       </div>

       {/* Controls */}
       <div className="h-28 bg-deshret-black flex items-center justify-around px-6 pb-4 pt-2">
         {!capturedImage ? (
           <>
             {allowUpload && (
               <button 
                 onClick={() => fileInputRef.current?.click()}
                 className="flex flex-col items-center text-gray-400 gap-1"
               >
                 <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center">
                   <ImageIcon size={20} />
                 </div>
                 <span className="text-[10px]">Upload</span>
                 <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleFileUpload}
                 />
               </button>
             )}

             <button 
               onClick={takePhoto}
               className="w-16 h-16 rounded-full border-4 border-white bg-deshret-red shadow-lg flex items-center justify-center transform active:scale-95 transition"
             >
               <Camera className="text-white" />
             </button>

             {allowUpload && <div className="w-10" />} {/* Spacer */}
           </>
         ) : (
           <>
             <button 
                onClick={retake}
                className="flex flex-col items-center text-white gap-1"
             >
               <div className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center">
                 <X size={20} />
               </div>
               <span className="text-xs">Retake</span>
             </button>
             
             <button 
                onClick={confirmPhoto}
                className="flex flex-col items-center text-deshret-light gap-1"
             >
               <div className="w-12 h-12 rounded-full bg-deshret-red flex items-center justify-center shadow-md shadow-deshret-red/50">
                 <Check size={24} />
               </div>
               <span className="text-xs font-bold">Use Photo</span>
             </button>
           </>
         )}
       </div>
    </div>
  );
};
