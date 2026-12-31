// Photo pixels stay in the browser. Only the library and model are fetched.
const visionBase = "https://unpkg.com/@mediapipe/tasks-vision@0.10.22-rc.20250304";
const modelUrl = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
let landmarkerPromise;

class ShadeScanError extends Error {
  name = "ShadeScanError";
}

let runtimePromise;

function getRuntime() {
  runtimePromise ||= (async () => {
    const { FaceLandmarker, FilesetResolver } = await import(visionBase + "/vision_bundle.mjs");
    return { FaceLandmarker, runtime: await FilesetResolver.forVisionTasks(visionBase + "/wasm") };
  })().catch(error => {
    runtimePromise = null;
    throw error;
  });
  return runtimePromise;
}

async function createLandmarker(runningMode) {
  const { FaceLandmarker, runtime } = await getRuntime();
  const detector = await FaceLandmarker.createFromOptions(runtime, {
    baseOptions: { modelAssetPath: modelUrl, delegate: "CPU" },
    runningMode,
    numFaces: 2
  });
  return { detector, mesh: FaceLandmarker.FACE_LANDMARKS_TESSELATION };
}

function getLandmarker() {
  landmarkerPromise ||= createLandmarker("IMAGE").then(result => result.detector).catch(error => {
    landmarkerPromise = null;
    throw error;
  });
  return landmarkerPromise;
}

function lightness(red, green, blue) {
  const linear = [red, green, blue].map(value => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  return luminance <= 0.008856 ? luminance * 903.3 : 116 * Math.cbrt(luminance) - 16;
}

function median(values) {
  values.sort((a, b) => a - b);
  return values[Math.floor(values.length / 2)];
}

const cheekPoints = [50, 101, 280, 330];

function samplePoints(face) {
  const lowerCheeks = [[101, 172], [330, 397]].map(([cheek, jaw]) => ({
    x: (face[cheek].x + face[jaw].x) / 2,
    y: (face[cheek].y + face[jaw].y) / 2
  }));
  return [...cheekPoints.map(index => face[index]), ...lowerCheeks];
}

function cheekLightness(canvas, context, face) {
  const eyeDistance = Math.hypot(
    (face[33].x - face[263].x) * canvas.width,
    (face[33].y - face[263].y) * canvas.height
  );
  if (eyeDistance < 45 || Math.abs(face[33].y - face[263].y) * canvas.height > eyeDistance * 0.2) {
    throw new ShadeScanError("Try a closer photo with your face upright and looking straight ahead.");
  }

  const radius = Math.round(eyeDistance * 0.065);
  const samples = samplePoints(face).map(point => {
    const x = Math.round(point.x * canvas.width) - radius;
    const y = Math.round(point.y * canvas.height) - radius;
    const size = radius * 2 + 1;
    if (x < 0 || y < 0 || x + size > canvas.width || y + size > canvas.height) {
      throw new ShadeScanError("Keep your full face inside the photo.");
    }
    const pixels = context.getImageData(x, y, size, size).data;
    const values = [];
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] === 255) {
        values.push(lightness(pixels[i], pixels[i + 1], pixels[i + 2]));
      }
    }
    if (values.length < size * size * 0.9) throw new ShadeScanError("Try a photo with your cheeks and jaw visible.");
    return median(values);
  });

  if (Math.max(...samples) - Math.min(...samples) > 18 || samples.some(value => value < 6 || value > 97)) {
    throw new ShadeScanError("Try again in soft, even daylight with your cheeks and jaw visible.");
  }
  return median(samples);
}

function drawFrame(source, width, height, canvas, context) {
  const scale = Math.min(1, 640 / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
}

function measureLightness(canvas, context, faces) {
  if (faces.length !== 1) throw new ShadeScanError("Frame one face, looking straight ahead.");
  return cheekLightness(canvas, context, faces[0]);
}

function shadeRange(value) {
  // Uncalibrated appearance bands for a starting point the user can override.
  return value >= 79 ? "fair" : value >= 69 ? "light" : value >= 60 ? "medium"
    : value >= 49 ? "tan" : value >= 34 ? "deep" : "rich";
}

export async function estimateShade(file, isCurrent) {
  let landmarker;
  try {
    landmarker = await getLandmarker();
  } catch {
    throw new ShadeScanError("The selfie tool couldn’t start. You can still choose a shade range below.");
  }
  if (!isCurrent()) return null;

  let photo;
  try {
    photo = await createImageBitmap(file);
  } catch {
    throw new ShadeScanError("This photo couldn’t be opened. Try a JPG, PNG, or WebP.");
  }

  const canvas = document.createElement("canvas");
  try {
    if (!isCurrent()) return null;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    drawFrame(photo, photo.width, photo.height, canvas, context);
    let faces;
    try {
      faces = landmarker.detect(canvas).faceLandmarks;
    } catch {
      throw new ShadeScanError("The selfie tool couldn’t read this photo. Try again or choose a shade range below.");
    }
    return shadeRange(measureLightness(canvas, context, faces));
  } finally {
    photo.close();
    canvas.width = canvas.height = 0;
  }
}


// The overlay is drawn from actual landmarks. Frames never leave the device.
export async function startShadeCamera({ video, overlay, signal, getBlushPlacement, getTint, onCameraOn, onFrame, onError }) {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new ShadeScanError("Camera access requires HTTPS or localhost. You can upload a photo or choose a range manually.");
  }

  let stream, detector, frameRequest, mesh;
  let lastFrame = -1, lastScan = -Infinity, lastInference = -Infinity;
  let readings = [], previousCenter = null;
  const canvas = document.createElement("canvas");
  const image = canvas.getContext("2d", { willReadFrequently: true });
  const lines = overlay.getContext("2d");

  function stop() {
    signal.removeEventListener("abort", stop);
    cancelAnimationFrame(frameRequest);
    stream?.getTracks().forEach(track => track.stop());
    if (stream && video.srcObject === stream) {
      video.srcObject = null;
      overlay.width = overlay.height = 0;
    }
    detector?.close();
    detector = null;
    canvas.width = canvas.height = 0;
  }

  function inspectFrame() {
    drawFrame(video, video.videoWidth, video.videoHeight, canvas, image);
    lastInference = Math.max(performance.now(), lastInference + 1);
    return detector.detectForVideo(canvas, lastInference).faceLandmarks;
  }

  function readLiveShade(faces) {
    if (getBlushPlacement && faces.length === 1) {
      return { range: null, message: "Color follows your face as you move." };
    }
    try {
      if (faces.length === 1) {
        const center = faces[0][1];
        const moved = previousCenter && Math.hypot(center.x - previousCenter.x, center.y - previousCenter.y) > 0.018;
        previousCenter = center;
        if (moved) {
          readings = [];
          return { range: null, message: "Hold still while Rola checks your shade range." };
        }
      }
      readings.push(measureLightness(canvas, image, faces));
      if (readings.length > 5) readings.shift();
      if (readings.length < 5) {
        return { range: null, message: "Face found. Sampling cheeks and jaw across several frames…" };
      }
      if (Math.max(...readings) - Math.min(...readings) > 5) {
        return { range: null, message: "The readings are changing. Hold still and face even light." };
      }
      return {
        range: shadeRange(median([...readings])),
        message: "Cheek and jaw samples agree across five frames."
      };
    } catch (error) {
      if (error.name !== "ShadeScanError") throw error;
      readings = [];
      previousCenter = null;
      return {
        range: null,
        message: faces.length === 0 ? "Center your face in the preview."
          : faces.length > 1 ? "Keep only one face in view." : error.message
      };
    }
  }

  function drawBlush(face) {
    const {color, alpha} = getTint?.() || {color: "#c45169", alpha: .5};
    if (getBlushPlacement() === "lip") {
      lines.save();
      lines.beginPath();
      for (const loop of [
        [61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146],
        [78,191,80,81,82,13,312,311,310,415,308,324,318,402,317,14,87,178,88,95]
      ]) {
        loop.forEach((index,i) => {
          const point = face[index];
          lines[i ? "lineTo" : "moveTo"](point.x * overlay.width, point.y * overlay.height);
        });
        lines.closePath();
      }
      lines.fillStyle = color;
      lines.globalAlpha = alpha;
      lines.fill("evenodd");
      lines.restore();
      return;
    }
    const high = getBlushPlacement() === "high";
    const points = high ? [50, 280] : [101, 330];
    const radius = Math.hypot(
      (face[33].x - face[263].x) * overlay.width,
      (face[33].y - face[263].y) * overlay.height
    ) * 0.24;
    for (const [side, index] of points.entries()) {
      const x = face[index].x * overlay.width;
      const y = face[index].y * overlay.height;
      lines.save();
      lines.translate(x, y);
      lines.rotate(high ? (side ? -1 : 1) * Math.PI / 6 : 0);
      lines.scale(1, high ? 0.53 : 0.75);
      const tint = lines.createRadialGradient(0, 0, 0, 0, 0, radius);
      lines.globalAlpha = alpha;
      tint.addColorStop(0, color);
      tint.addColorStop(1, color + "00");
      lines.fillStyle = tint;
      lines.fillRect(-radius, -radius, radius * 2, radius * 2);
      lines.restore();
    }
  }

  function render(timestamp) {
    if (signal.aborted || !detector) return;
    if (video.readyState >= 2 && video.currentTime !== lastFrame && timestamp - lastScan >= 125) {
      lastFrame = video.currentTime;
      lastScan = timestamp;
      try {
        const faces = inspectFrame();
        const feedback = readLiveShade(faces);
        overlay.width = canvas.width;
        overlay.height = canvas.height;
        if (faces.length === 1 && getBlushPlacement) {
          drawBlush(faces[0]);
        } else if (faces.length === 1) {
          const points = faces[0];
          lines.strokeStyle = "#f2edf8";
          lines.lineWidth = 0.65;
          lines.beginPath();
          for (const { start, end } of mesh) {
            lines.moveTo(points[start].x * overlay.width, points[start].y * overlay.height);
            lines.lineTo(points[end].x * overlay.width, points[end].y * overlay.height);
          }
          lines.stroke();
          lines.fillStyle = "#f2edf8";
          for (const point of samplePoints(points)) {
            lines.beginPath();
            lines.arc(point.x * overlay.width, point.y * overlay.height, 2.5, 0, 2 * Math.PI);
            lines.fill();
          }
        }
        onFrame(feedback);
      } catch {
        stop();
        onError("Live face tracking stopped. Try reopening the camera or upload a photo.");
        return;
      } finally {
        canvas.width = canvas.height = 0;
      }
    }
    frameRequest = requestAnimationFrame(render);
  }

  try {
    signal.addEventListener("abort", stop, { once: true });
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } }
    });
    if (signal.aborted) return;
    stream.getVideoTracks().forEach(track => track.addEventListener("ended", () => {
      stop();
      if (!signal.aborted) onError("The camera disconnected. Try reopening it or upload a photo.");
    }, { once: true }));
    video.srcObject = stream;
    onCameraOn?.();
    await video.play();
    if (signal.aborted) return;
    ({ detector, mesh } = await createLandmarker("VIDEO"));
    if (signal.aborted) return;
    frameRequest = requestAnimationFrame(render);

    return {
      capture() {
        try {
          const current = measureLightness(canvas, image, inspectFrame());
          if (readings.length < 5 || Math.max(current, ...readings) - Math.min(current, ...readings) > 5) {
            throw new ShadeScanError("Hold still until the shade estimate settles, then try again.");
          }
          return shadeRange(median([...readings.slice(1), current]));
        } finally {
          canvas.width = canvas.height = 0;
        }
      }
    };
  } catch (error) {
    stop();
    if (signal.aborted) return;
    if (error.name === "NotAllowedError") {
      throw new ShadeScanError("Camera permission was declined. You can upload a photo or choose a range manually.");
    }
    if (error.name === "NotFoundError" || error.name === "NotReadableError") {
      throw new ShadeScanError("The camera is unavailable. You can upload a photo or choose a range manually.");
    }
    throw new ShadeScanError("Live tracking couldn’t start. Try uploading a photo or choosing a range manually.");
  } finally {
    if (signal.aborted) stop();
  }
}
