import React, { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';

const VideoCall = () => {
  const webcamRef = useRef<Webcam>(null);
  const [inCall, setInCall] = useState(false);
  const [callMuted, setCallMuted] = useState(false);
  const [videoDisabled, setVideoDisabled] = useState(false);

  const toggleCall = () => {
    setInCall(!inCall);
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-4xl bg-gray-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-4 bg-gray-900 border-b border-gray-700 flex justify-between items-center">
          <h2 className="text-white text-xl font-semibold">Telemedicine & Family Care Call</h2>
          <span className="text-green-400 text-sm font-medium flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400"></span>
            End-to-End Encrypted
          </span>
        </div>

        <div className="relative aspect-video bg-black flex items-center justify-center">
          {inCall ? (
            <div className="relative w-full h-full">
              {!videoDisabled && (
                <Webcam
                  audio={!callMuted}
                  ref={webcamRef}
                  className="w-full h-full object-cover"
                  mirrored={true}
                />
              )}
              {videoDisabled && (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gray-800 text-gray-400">
                  <div className="w-24 h-24 rounded-full bg-gray-700 flex items-center justify-center text-3xl font-bold mb-4">
                    CG
                  </div>
                  <p>Video Disabled</p>
                </div>
              )}

              <div className="absolute bottom-4 right-4 w-1/4 max-w-[200px] aspect-video bg-gray-700 rounded-lg overflow-hidden border-2 border-white shadow-lg">
                <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                  Parent (Connecting...)
                </div>
              </div>
            </div>
          ) : (
            <div className="text-gray-400 text-center">
              <div className="w-24 h-24 rounded-full bg-gray-800 mx-auto mb-4 flex items-center justify-center">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                </svg>
              </div>
              <p className="text-lg mb-2">Ready to connect</p>
              <p className="text-sm text-gray-500">Ensure your camera and microphone are connected</p>
            </div>
          )}
        </div>

        <div className="p-6 bg-gray-800 flex justify-center gap-6">
          <button
            onClick={() => setCallMuted(!callMuted)}
            disabled={!inCall}
            className={`p-4 rounded-full transition-colors ${callMuted ? 'bg-red-500 text-white' : 'bg-gray-700 text-white hover:bg-gray-600'} ${!inCall && 'opacity-50 cursor-not-allowed'}`}
          >
            {callMuted ? 'Unmute' : 'Mute'}
          </button>

          <button
            onClick={toggleCall}
            className={`px-8 py-4 rounded-full font-bold text-white shadow-lg transition-transform hover:scale-105 ${inCall ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
          >
            {inCall ? 'End Call' : 'Start Call'}
          </button>

          <button
            onClick={() => setVideoDisabled(!videoDisabled)}
            disabled={!inCall}
            className={`p-4 rounded-full transition-colors ${videoDisabled ? 'bg-red-500 text-white' : 'bg-gray-700 text-white hover:bg-gray-600'} ${!inCall && 'opacity-50 cursor-not-allowed'}`}
          >
            {videoDisabled ? 'Enable Video' : 'Disable Video'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoCall;
