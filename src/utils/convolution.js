export function applyConvolution(imageData, kernel) {
    const width = imageData.width;
    const height = imageData.height;
    const src = imageData.data;
    const output = new Uint8ClampedArray(src.length);

    const side = Math.round(Math.sqrt(kernel.length));
    const half = Math.floor(side / 2);

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let r = 0, g = 0, b = 0;

            // Alpha is usually preserved or set to 255. Let's preserve original alpha or set to 255.
            // Usually filters apply to RGB.

            for (let ky = 0; ky < side; ky++) {
                for (let kx = 0; kx < side; kx++) {
                    const cy = y + ky - half;
                    const cx = x + kx - half;

                    // Simple zero-padding for borders
                    if (cx >= 0 && cx < width && cy >= 0 && cy < height) {
                        const offset = (cy * width + cx) * 4;
                        const weight = kernel[ky * side + kx];
                        r += src[offset] * weight;
                        g += src[offset + 1] * weight;
                        b += src[offset + 2] * weight;
                    }
                }
            }

            const dstOffset = (y * width + x) * 4;
            output[dstOffset] = r;
            output[dstOffset + 1] = g;
            output[dstOffset + 2] = b;
            output[dstOffset + 3] = src[dstOffset + 3]; // Preserve alpha
        }
    }
    return new ImageData(output, width, height);
}
