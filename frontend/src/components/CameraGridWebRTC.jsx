import { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Pause, Camera } from "lucide-react";
import { toast } from "sonner";
import { io } from "socket.io-client";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const CameraBoxWebRTC = ({ camera, position, socket }) => {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState("stopped");
  const [frameData, setFrameData] = useState(null);
  const imgRef = useRef(null);
  const cameraStartedRef = useRef(false);

  // Handle incoming frames
  useEffect(() => {
    if (!socket || !camera) return;

    const handleFrame = (data) => {
      if (data.camera_id === camera.id) {
        console.log('📸 Frame received, size:', data.frame?.length);
        const base64Image = `data:image/jpeg;base64,${data.frame}`;
        setFrameData(base64Image);
        setStatus("monitoring");
      }
    };

    const handleCameraStarted = (data) => {
      if (data.camera_id === camera.id) {
        console.log('🎥 Camera started successfully:', camera.id);
        setIsActive(true);
        toast.success(`${camera.name} başlatıldı (WebRTC)`);
      }
    };

    const handleError = (data) => {
      console.error('❌ Camera error:', data);
      toast.error(data.message || 'Kamera hatası');
    };

    socket.on('camera_frame', handleFrame);
    socket.on('camera_started', handleCameraStarted);
    socket.on('error', handleError);

    return () => {
      socket.off('camera_frame', handleFrame);
      socket.off('camera_started', handleCameraStarted);
      socket.off('error', handleError);
    };
  }, [socket, camera]);

  // Auto-start camera once
  useEffect(() => {
    if (camera && socket && socket.connected && !cameraStartedRef.current) {
      console.log('🚀 Auto-starting camera:', camera.id, camera.name);
      cameraStartedRef.current = true;
      socket.emit('start_webrtc_camera', { camera_id: camera.id });
      setIsActive(true);
    }
  }, [camera, socket]);

  const startCamera = () => {
    if (!socket || isActive) return;
    console.log('🚀 Manual start camera:', camera.id, camera.name);
    socket.emit('start_webrtc_camera', { camera_id: camera.id });
    setIsActive(true);
    cameraStartedRef.current = true;
  };

  const stopCamera = () => {
    if (!socket || !isActive) return;
    socket.emit('stop_webrtc_camera', { camera_id: camera.id });
    setIsActive(false);
    setStatus("stopped");
    setFrameData(null);
    cameraStartedRef.current = false;
    toast.info(`${camera.name} durduruldu`);
  };

  const toggleCamera = () => {
    if (isActive) {
      stopCamera();
    } else {
      startCamera();
    }
  };

  const statusColors = {
    monitoring: "border-zinc-700",
    allowed: "border-green-500 status-allowed",
    blocked: "border-red-500 status-blocked",
    unknown: "border-yellow-500 status-unknown",
    stopped: "border-zinc-800",
  };

  return (
    <Card
      data-testid={`camera-box-webrtc-${position}`}
      className={`camera-box bg-zinc-900 border-2 ${statusColors[status]} transition-all duration-300 overflow-hidden`}
    >
      <div className="aspect-video bg-zinc-950 relative flex items-center justify-center">
        {frameData ? (
          <img
            ref={imgRef}
            src={frameData}
            alt={camera.name}
            className="w-full h-full object-cover"
            onLoad={() => console.log('🖼️ Image loaded successfully')}
            onError={(e) => {
              console.error('❌ Image load error:', e);
              console.log('Frame data length:', frameData?.length);
            }}
          />
        ) : isActive ? (
          <div className="flex flex-col items-center gap-3">
            <Camera className="h-12 w-12 text-zinc-700 animate-pulse" />
            <p className="text-sm text-zinc-400">Görüntü bekleniyor...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <Camera className="h-12 w-12 text-zinc-700" />
            <p className="text-sm text-zinc-600">Kamera Kapalı</p>
          </div>
        )}

        {/* Status indicator */}
        {isActive && (
          <div className="absolute top-2 left-2 flex items-center gap-2 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full">
            <div className="h-2 w-2 rounded-full bg-green-500 pulse" />
            <span className="text-xs font-medium">WebRTC</span>
          </div>
        )}

        {/* Camera controls */}
        <div className="absolute top-2 right-2">
          <Button
            data-testid={`camera-toggle-webrtc-${position}`}
            size="sm"
            variant="secondary"
            onClick={toggleCamera}
            className="bg-black/60 backdrop-blur-sm hover:bg-black/80"
          >
            {isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Camera info */}
      <div className="p-3 space-y-1">
        <h3 className="font-semibold text-sm">{camera.name}</h3>
        <div className="flex items-center justify-between text-xs text-zinc-500">
          <span>IP: {camera.url || "Demo"}</span>
          <span className="text-green-400">WebRTC Mode</span>
        </div>
      </div>
    </Card>
  );
};

const CameraGridWebRTC = ({ cameras }) => {
  const [gridCameras, setGridCameras] = useState([]);
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Initialize Socket.IO connection
    const socketUrl = BACKEND_URL.replace('/api', '');
    console.log('Connecting to Socket.IO:', socketUrl);
    const newSocket = io(socketUrl, {
      path: '/socket.io/',
      transports: ['polling', 'websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
      timeout: 10000
    });

    newSocket.on('connect', () => {
      console.log('✅ Socket.IO connected!', newSocket.id);
      setConnected(true);
      toast.success('WebRTC bağlantısı kuruldu');
    });

    newSocket.on('disconnect', (reason) => {
      console.log('❌ Socket.IO disconnected:', reason);
      setConnected(false);
      toast.error('WebRTC bağlantısı kesildi');
    });

    newSocket.on('connect_error', (error) => {
      console.error('❌ Socket.IO connect error:', error);
      toast.error('Bağlantı hatası: ' + error.message);
    });

    newSocket.on('connection_status', (data) => {
      console.log('📡 Connection status:', data);
    });

    newSocket.on('error', (data) => {
      console.error('❌ Socket.IO error:', data);
      toast.error(data.message);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  useEffect(() => {
    const slots = Array(4).fill(null);
    cameras.slice(0, 4).forEach((cam, idx) => {
      slots[cam.position || idx] = cam;
    });
    setGridCameras(slots);
  }, [cameras]);

  return (
    <div data-testid="camera-grid-webrtc" className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            Kamera İzleme
            <span className={`text-xs px-2 py-1 rounded-full ${connected ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
              {connected ? 'WebRTC Aktif' : 'Bağlantı Bekleniyor'}
            </span>
          </h2>
        </div>
        <div className="text-sm text-zinc-400">{cameras.length} / 4 Kamera</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {gridCameras.map((camera, idx) =>
          camera ? (
            <CameraBoxWebRTC key={camera.id} camera={camera} position={idx} socket={socket} />
          ) : (
            <Card
              key={idx}
              data-testid={`empty-camera-slot-webrtc-${idx}`}
              className="camera-box bg-zinc-900/50 border-2 border-dashed border-zinc-800"
            >
              <div className="aspect-video flex items-center justify-center">
                <div className="text-center">
                  <Camera className="h-12 w-12 text-zinc-700 mx-auto mb-2" />
                  <p className="text-sm text-zinc-600">Kamera Eklenmedi</p>
                </div>
              </div>
              <div className="p-3">
                <p className="text-xs text-zinc-600">Slot {idx + 1}</p>
              </div>
            </Card>
          )
        )}
      </div>
    </div>
  );
};

export default CameraGridWebRTC;
