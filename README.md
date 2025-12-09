# CNN Filter Visualizer

A React-based interactive tool to visualize Convolutional Neural Network (CNN) filters.

## Features
- **Real-time Convolution**: Apply 3x3 kernels to images in the browser.
- **Preset Filters**: Instant access to common kernels:
  - Edge Detection (Sobel/Laplacian variants)
  - Blur (Box, Gaussian)
  - Sharpen
  - Emboss
- **Custom Kernels**: Edit the matrix values manually to experiment.
- **Image Upload**: Use your own images to see how filters affect them.

## Tech Stack
- React
- Vite
- Canvas API for image processing

## How to Run
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open http://localhost:5175 in your browser.

## Concept
This tool demonstrates the fundamental operation of CNNs: **Convolution**. A small matrix (kernel) slides over the input image, performing element-wise multiplication and summation to produce a "Feature Map". Different kernels extract different features (like edges).
