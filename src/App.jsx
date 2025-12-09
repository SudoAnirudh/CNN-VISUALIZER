import { useState, useEffect, useRef, useCallback } from 'react'
import { applyConvolution } from './utils/convolution'
import './index.css' // Ensure index styles are applied

const PRESET_KERNELS = {
  identity: { name: 'Identity', matrix: [0, 0, 0, 0, 1, 0, 0, 0, 0] },
  edge_hard: { name: 'Edge Detection (Hard)', matrix: [-1, -1, -1, -1, 8, -1, -1, -1, -1] },
  edge_soft: { name: 'Edge Detection (Soft)', matrix: [0, 1, 0, 1, -4, 1, 0, 1, 0] },
  sharpen: { name: 'Sharpen', matrix: [0, -1, 0, -1, 5, -1, 0, -1, 0] },
  box_blur: { name: 'Box Blur', matrix: Array(9).fill(1 / 9) },
  gaussian_blur: { name: 'Gaussian Blur', matrix: [1 / 16, 2 / 16, 1 / 16, 2 / 16, 4 / 16, 2 / 16, 1 / 16, 2 / 16, 1 / 16] },
  emboss: { name: 'Emboss', matrix: [-2, -1, 0, -1, 1, 1, 0, 1, 2] },
};

function App() {
  const [selectedKernelKey, setSelectedKernelKey] = useState('edge_hard');
  const [customKernel, setCustomKernel] = useState(PRESET_KERNELS.edge_hard.matrix);
  const [imageSrc, setImageSrc] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Watermark State
  const [watermarkEnabled, setWatermarkEnabled] = useState(false);
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.5);

  const originalCanvasRef = useRef(null);
  const processedCanvasRef = useRef(null);

  // Load default image
  useEffect(() => {
    const defaultImage = new Image();
    defaultImage.src = 'https://picsum.photos/400/400?grayscale'; // Use a grayscale placeholder or any random one
    defaultImage.crossOrigin = "Anonymous";
    defaultImage.onload = () => {
      setImageSrc(defaultImage.src);
    }
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImageSrc(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const drawOriginal = useCallback(() => {
    if (!originalCanvasRef.current || !imageSrc) return;
    const canvas = originalCanvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.src = imageSrc;
    img.onload = () => {
      // Scale down if too big for performance
      const maxWidth = 500;
      const scale = Math.min(1, maxWidth / img.width);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Image
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Draw Watermark
      if (watermarkEnabled) {
        ctx.save();
        ctx.globalAlpha = watermarkOpacity;
        ctx.font = `bold ${canvas.width * 0.15}px Inter, sans-serif`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.lineWidth = 2;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(-Math.PI / 4);

        ctx.fillText(watermarkText, 0, 0);
        ctx.strokeText(watermarkText, 0, 0);

        ctx.restore();
      }

      processImage();
    };
  }, [imageSrc, watermarkEnabled, watermarkText, watermarkOpacity]); // Add watermark dependencies explicitly

  useEffect(() => {
    drawOriginal();
  }, [drawOriginal]);

  const processImage = async () => {
    if (!originalCanvasRef.current || !processedCanvasRef.current) return;

    setIsProcessing(true);

    // Small timeout to allow UI to update (show loading)
    await new Promise(r => setTimeout(r, 50));

    const srcCanvas = originalCanvasRef.current;
    const ctx = srcCanvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, srcCanvas.width, srcCanvas.height);

    const outputImageData = applyConvolution(imageData, customKernel);

    const destCanvas = processedCanvasRef.current;
    destCanvas.width = srcCanvas.width;
    destCanvas.height = srcCanvas.height;
    const destCtx = destCanvas.getContext('2d');
    destCtx.putImageData(outputImageData, 0, 0);

    setIsProcessing(false);
  };

  // Re-process when kernel changes
  useEffect(() => {
    if (imageSrc) {
      processImage();
    }
  }, [customKernel]);

  const handleKernelChange = (index, value) => {
    const newKernel = [...customKernel];
    newKernel[index] = parseFloat(value) || 0;
    setCustomKernel(newKernel);
    setSelectedKernelKey('custom');
  };

  const selectPreset = (key) => {
    setSelectedKernelKey(key);
    setCustomKernel(PRESET_KERNELS[key].matrix);
  };

  return (
    <div className="App">
      <h1>CNN Filter Visualizer</h1>
      <p style={{ color: 'var(--color-text-dim)', marginBottom: '2rem' }}>
        Visualize how Convolutional Neural Network layers extract features using different kernels.
      </p>

      <div className="container card">
        <div className="controls">
          <div className="section">
            <label>1. Select Input Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="file-input"
              style={{ padding: '0.5rem', width: '100%', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}
            />
          </div>

          <div className="section">
            <label>2. Data Security: Watermarking</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                  type="checkbox"
                  id="wm-enable"
                  checked={watermarkEnabled}
                  onChange={(e) => setWatermarkEnabled(e.target.checked)}
                  style={{ width: '20px', height: '20px', accentColor: 'var(--color-primary)' }}
                />
                <label htmlFor="wm-enable" style={{ margin: 0, cursor: 'pointer' }}>Enable Watermark</label>
              </div>

              {watermarkEnabled && (
                <div style={{ paddingLeft: '10px', borderLeft: '2px solid var(--glass-border)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div>
                    <label style={{ fontSize: '0.9em' }}>Watermark Text</label>
                    <input
                      type="text"
                      value={watermarkText}
                      onChange={(e) => setWatermarkText(e.target.value)}
                      style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.3)', color: 'white' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.9em' }}>Opacity: {Math.round(watermarkOpacity * 100)}%</label>
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.1"
                      value={watermarkOpacity}
                      onChange={(e) => setWatermarkOpacity(parseFloat(e.target.value))}
                      style={{ width: '100%' }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="section">
            <label>3. Choose Filter Kernel</label>
            <div className="filter-btn-group">
              {Object.entries(PRESET_KERNELS).map(([key, preset]) => (
                <button
                  key={key}
                  onClick={() => selectPreset(key)}
                  style={{
                    borderColor: selectedKernelKey === key ? 'var(--color-primary)' : '',
                    backgroundColor: selectedKernelKey === key ? 'rgba(56, 189, 248, 0.1)' : ''
                  }}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          <div className="section">
            <label>Kernel Matrix (3x3)</label>
            <div className="kernel-grid">
              {customKernel.map((val, idx) => (
                <input
                  key={idx}
                  type="number"
                  step="0.1"
                  value={val} // Round for display? Maybe not to keep precision
                  onChange={(e) => handleKernelChange(idx, e.target.value)}
                  className="kernel-input"
                />
              ))}
            </div>
            <button onClick={processImage} style={{ width: '100%', marginTop: '0.5rem' }}>
              {isProcessing ? 'Processing...' : 'Apply Convolution'}
            </button>
          </div>

          <div className="section">
            <label>How custom math works:</label>
            <p style={{ fontSize: '0.85em', color: 'var(--color-text-dim)' }}>
              Each pixel in the output is the weighted sum of the neighbors in the input, where weights are defined by the kernel matrix.
              <br /><br />
              <b>Edges</b> are detected where pixel values change rapidly (high gradient).
              <br />
              <b>Blur</b> averages pixels, smoothing out noise.
              <br />
              <b>Sharpen</b> enhances the difference between a center pixel and its neighbors.
            </p>
          </div>
        </div>

        <div className="visualizer-area">
          <div className="canvas-comparison">
            <div className="canvas-container">
              <label>Input Image</label>
              <canvas ref={originalCanvasRef} />
            </div>

            <div className="canvas-container">
              <label>Output Feature Map</label>
              <canvas ref={processedCanvasRef} />
              {isProcessing && <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', background: 'rgba(0,0,0,0.8)', padding: '10px', borderRadius: '8px' }}>Processing...</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


export default App
