/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Computer Vision Scan & Feature Analysis View
 */

import React, { useState, useRef } from 'react';
import { 
  Camera, 
  Upload, 
  Eye, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Sliders, 
  Layers, 
  Scan,
  RefreshCw,
  Sparkles,
  Info
} from 'lucide-react';
import { FeedType, VisionAnalysisResult, ImageQualityCheck, LanguageCode } from '../types';
import { useLanguage } from '../locales';
import { analyzeImageFileQuality } from '../services/imageValidation';
import { visionService } from '../services/visionModel';

interface VisionScanViewProps {
  language?: LanguageCode;
  onSendToFullTest?: (imageUrl: string, vision: VisionAnalysisResult) => void;
}

export const VisionScanView: React.FC<VisionScanViewProps> = ({
  onSendToFullTest
}) => {
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [feedType, setFeedType] = useState<FeedType>('Maize Silage');
  const [selectedImage, setSelectedImage] = useState<string>('https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=600&q=80');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [imageQuality, setImageQuality] = useState<ImageQualityCheck | null>({
    is_acceptable: true,
    blur_score: 92,
    brightness_score: 84,
    sample_visibility_score: 88,
    camera_angle: 'optimal',
    resolution_ok: true,
    issues: [],
    instructions: []
  });

  const [visionResult, setVisionResult] = useState<VisionAnalysisResult | null>({
    mold_detected: false,
    mold_confidence: 0.04,
    foreign_material_detected: false,
    foreign_materials: [],
    visual_quality: 'high',
    visual_confidence: 0.95,
    color_profile: 'Uniform golden-olive green with distinct yellow corn kernels',
    texture_profile: 'Clean leaf and stem structure, uniform chop length (12-19mm)',
    particle_characteristics: 'Optimal kernel cracking, minimal fines/dust',
    observations: [
      'No fungal mycelia or spore mats detected.',
      'Even compaction and moisture distribution.',
      'Surface shows no signs of dark aerobic oxidation.'
    ],
    model_name: 'YOLOv8-Silage-Edge'
  });

  const sampleLibrary = [
    {
      label: 'Optimal Maize Silage (Clean)',
      url: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=600&q=80',
      feed: 'Maize Silage' as FeedType,
      isMoldy: false
    },
    {
      label: 'Silage with Fungal Mold (Aerobic Rot)',
      url: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=600&q=80',
      feed: 'Maize Silage' as FeedType,
      isMoldy: true
    },
    {
      label: 'Sorghum Forage (Surface Darkening)',
      url: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=600&q=80',
      feed: 'Sorghum Silage' as FeedType,
      isMoldy: false
    },
    {
      label: 'Grass Silage / Napier (Long Fiber)',
      url: 'https://images.unsplash.com/photo-1527842891421-42eec6e703ea?auto=format&fit=crop&w=600&q=80',
      feed: 'Grass Silage' as FeedType,
      isMoldy: false
    }
  ];

  const handleSelectImage = async (url: string, feed: FeedType, isMoldy: boolean) => {
    setSelectedImage(url);
    setFeedType(feed);
    setIsScanning(true);

    // Validate quality
    const q = await analyzeImageFileQuality(url);
    setImageQuality(q);

    // Run inference
    const result = await visionService.analyzeSample(url, feed, {
      simulateMold: isMoldy
    });

    setVisionResult(result);
    setIsScanning(false);
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const dataUrl = event.target?.result as string;
      setSelectedImage(dataUrl);
      setIsScanning(true);

      const q = await analyzeImageFileQuality(dataUrl);
      setImageQuality(q);

      if (q.is_acceptable) {
        const result = await visionService.analyzeSample(dataUrl, feedType);
        setVisionResult(result);
      } else {
        setVisionResult(null);
      }
      setIsScanning(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Scan className="w-6 h-6 text-emerald-600" />
            <span>{t.visionEngineTitle}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {t.visionEngineSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleUpload} 
            accept="image/*" 
            className="hidden" 
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-lg text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>{t.uploadNewPhoto}</span>
          </button>
        </div>
      </div>

      {/* Preset Selector */}
      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
        <span className="text-xs font-bold text-slate-700 block mb-2">
          {t.selectSampleImage}
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {sampleLibrary.map((item, idx) => (
            <button
              key={idx}
              onClick={() => handleSelectImage(item.url, item.feed, item.isMoldy)}
              className={`p-2 rounded-lg border text-left flex items-center gap-2 transition-all cursor-pointer ${
                selectedImage === item.url 
                  ? 'bg-white border-emerald-600 shadow-2xs ring-1 ring-emerald-600' 
                  : 'bg-white/80 border-slate-200 hover:border-slate-300'
              }`}
            >
              <img src={item.url} alt="" className="w-9 h-9 rounded object-cover shrink-0" crossOrigin="anonymous" />
              <div className="min-w-0">
                <span className="text-xs font-bold text-slate-900 block truncate">{item.label}</span>
                <span className="text-[10px] text-slate-500">{item.feed}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Vision Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Image Viewport with Simulated Bounding Box Overlay */}
        <div className="lg:col-span-7 bg-black rounded-2xl overflow-hidden border border-slate-800 relative min-h-[380px] flex items-center justify-center">
          <img 
            src={selectedImage} 
            alt="Silage Specimen" 
            className="w-full h-full object-contain max-h-[500px]"
            crossOrigin="anonymous"
          />

          {/* Scanning Animation */}
          {isScanning && (
            <div className="absolute inset-0 bg-emerald-950/40 backdrop-blur-xs flex flex-col items-center justify-center text-white">
              <RefreshCw className="w-10 h-10 animate-spin text-emerald-400 mb-2" />
              <span className="text-sm font-bold">{t.scanningMatrix}</span>
              <span className="text-xs text-emerald-200 mt-1">{t.scanningSubtitle}</span>
            </div>
          )}

          {/* Visual AI Detection Overlays */}
          {!isScanning && visionResult && (
            <div className="absolute inset-0 pointer-events-none p-4">
              {/* Mold Bounding Box */}
              {visionResult.mold_detected ? (
                <div className="absolute top-12 left-10 w-44 h-32 border-2 border-rose-500 bg-rose-500/15 rounded-lg animate-pulse">
                  <span className="absolute -top-3 left-2 bg-rose-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow">
                    {t.moldDetected.toUpperCase()} ({Math.round(visionResult.mold_confidence * 100)}%)
                  </span>
                </div>
              ) : (
                <div className="absolute top-8 left-8 w-60 h-44 border-2 border-emerald-400 bg-emerald-400/10 rounded-lg">
                  <span className="absolute -top-3 left-2 bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow">
                    {t.cleanForageMatrix} ({Math.round(visionResult.visual_confidence * 100)}%)
                  </span>
                </div>
              )}

              {/* Model Tag */}
              <div className="absolute bottom-3 left-3 bg-black/70 backdrop-blur text-emerald-300 font-mono text-[10px] px-2 py-1 rounded border border-white/10">
                Inference: {visionResult.model_name} • 384x384 Edge Tensor
              </div>
            </div>
          )}
        </div>

        {/* Right: Computer Vision Feature Inspector */}
        <div className="lg:col-span-5 space-y-4">
          {/* Quality Pre-Check Status */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 flex items-center justify-between">
              <span>{t.imageQualityValidation}</span>
              {imageQuality?.is_acceptable ? (
                <span className="text-emerald-700 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {t.passed}
                </span>
              ) : (
                <span className="text-rose-700 font-bold flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5" /> {t.rejected}
                </span>
              )}
            </h3>

            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="text-[10px] text-slate-400 block">{t.sharpness}</span>
                <span className="font-bold text-slate-800">{imageQuality?.blur_score}/100</span>
              </div>
              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="text-[10px] text-slate-400 block">{t.exposure}</span>
                <span className="font-bold text-slate-800">{imageQuality?.brightness_score}%</span>
              </div>
              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="text-[10px] text-slate-400 block">{t.visibility}</span>
                <span className="font-bold text-slate-800">{imageQuality?.sample_visibility_score}%</span>
              </div>
            </div>
          </div>

          {/* Detailed Vision Detections */}
          {visionResult && (
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-4">
              <div>
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-600" />
                  <span>{t.visionFindings}</span>
                </h3>
              </div>

              {/* Mold Indicator Card */}
              <div className={`p-3 rounded-lg border text-xs ${
                visionResult.mold_detected 
                  ? 'bg-rose-50 border-rose-200 text-rose-900' 
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}>
                <div className="flex items-center justify-between font-bold">
                  <span>{t.moldDetected}:</span>
                  <span className="uppercase">{visionResult.mold_detected ? `${t.yesHighRisk} 🔴` : `${t.noClean} 🟢`}</span>
                </div>
                {visionResult.mold_detected && visionResult.mold_type && (
                  <p className="mt-1 text-[11px] font-medium text-rose-700">
                    Spore classification: {visionResult.mold_type}
                  </p>
                )}
              </div>

              {/* Visual Color Profile */}
              <div className="text-xs space-y-1">
                <span className="font-bold text-slate-700 block">{t.colorProfile}</span>
                <p className="text-slate-600 bg-slate-50 p-2 rounded border border-slate-200">
                  {visionResult.color_profile}
                </p>
              </div>

              {/* Chop Texture & Particles */}
              <div className="text-xs space-y-1">
                <span className="font-bold text-slate-700 block">{t.textureProfile}</span>
                <p className="text-slate-600 bg-slate-50 p-2 rounded border border-slate-200">
                  {visionResult.texture_profile}
                </p>
              </div>

              {/* Specific Observations */}
              <div className="text-xs space-y-1">
                <span className="font-bold text-slate-700 block">{t.modelObservations}</span>
                <ul className="space-y-1 bg-slate-50 p-2.5 rounded border border-slate-200">
                  {visionResult.observations.map((obs, i) => (
                    <li key={i} className="flex items-start gap-1.5 text-slate-700">
                      <span className="text-emerald-600 font-bold">•</span>
                      <span>{obs}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Mandatory Notice */}
              <div className="text-[10px] text-slate-400 border-t border-slate-100 pt-2 leading-tight">
                {t.disclaimerBanner}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
