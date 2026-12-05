<script lang="ts">
  import { DrawingUtils, PoseLandmarker } from "@mediapipe/tasks-vision";
  import wasmLoaderPath from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
  import wasmBinaryPath from "@mediapipe/tasks-vision/vision_wasm_internal.wasm?url";
  import Camera from "./Camera.svelte";

  const modelAssetPath =
    "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task";

  // The minimum confidence for detecting a pose and for counting a pixel as
  // part of the person in the segmentation mask.
  const threshold = 0.5;

  // The heights of the chest and the waist as fractions of the way down from
  // the shoulders to the hips, from Drillis and Contini's body segment
  // proportions (shoulder 0.818, chest 0.720, waist 0.630, and hip 0.530 of
  // standing height).
  const levels = [0.34, 0.65];

  // The distance from the shoulders to the hips as a fraction of standing
  // height, from the same proportions (0.818 - 0.530).
  const proportion = 0.288;

  // The assumed ratio of the depth of the torso to its breadth at the chest
  // and at the waist.
  const depth = 0.75;

  // The weight of each frame's measurements in the running average.
  const smoothing = 0.1;

  // The user's standing height in centimeters.
  let stature = $state(170);

  // The circumferences of the chest and of the waist in centimeters, or
  // undefined before the first measurement.
  let girth = $state<number[]>();

  // The left shoulder, right shoulder, left hip, and right hip in the pose
  // landmark model.
  const keypoints = [11, 12, 23, 24];

  // The edges of the torso quadrilateral formed by the keypoints.
  const edges = [
    { start: 11, end: 12 },
    { start: 12, end: 24 },
    { start: 24, end: 23 },
    { start: 23, end: 11 },
  ];

  // The pose landmarker, or undefined until it's loaded.
  let model: PoseLandmarker | undefined;

  $effect(() => {
    // Aborted on cleanup, releasing the model if it's loaded or as soon as it
    // is.
    const controller = new AbortController();
    const { signal } = controller;

    (async () => {
      const landmarker = await PoseLandmarker.createFromOptions(
        { wasmLoaderPath, wasmBinaryPath },
        {
          baseOptions: { modelAssetPath, delegate: "GPU" },
          runningMode: "VIDEO",
          outputSegmentationMasks: true,
          minPoseDetectionConfidence: threshold,
          minPosePresenceConfidence: threshold,
          minTrackingConfidence: threshold,
        },
      );
      if (signal.aborted) return landmarker.close();
      signal.addEventListener("abort", () => landmarker.close());
      model = landmarker;
    })();

    return () => controller.abort();
  });

  // The drawing context of the canvas over the camera's video.
  let context = $state.raw() as CanvasRenderingContext2D;

  const drawing = $derived(new DrawingUtils(context));

  // Measures the chest and the waist in the video's current frame into girth,
  // and draws the torso and the measured spans over it.
  const draw = (video: HTMLVideoElement) => {
    if (!model) return;
    const result = model.detectForVideo(video, performance.now());

    const [landmarks] = result.landmarks;
    const [mask] = result.segmentationMasks ?? [];
    if (landmarks && mask) {
      const confidence = mask.getAsFloat32Array();

      // The keypoints in mask pixels.
      const [shoulderL, shoulderR, hipL, hipR] = keypoints.map((index) => ({
        x: landmarks[index].x * mask.width,
        y: landmarks[index].y * mask.height,
      }));

      // Centimeters per mask pixel, from the distance between the middle
      // of the shoulders and the middle of the hips.
      const scale =
        (proportion * stature) /
        Math.hypot(
          (shoulderL.x + shoulderR.x - hipL.x - hipR.x) / 2,
          (shoulderL.y + shoulderR.y - hipL.y - hipR.y) / 2,
        );

      // The ends of the body's silhouette along the chest line and along
      // the waist line, each found by walking outward from the middle of
      // the line between the two sides of the torso until the mask no
      // longer counts the pixel as part of the person.
      const spans = levels.map((level) => {
        const l = {
          x: shoulderL.x + level * (hipL.x - shoulderL.x),
          y: shoulderL.y + level * (hipL.y - shoulderL.y),
        };
        const r = {
          x: shoulderR.x + level * (hipR.x - shoulderR.x),
          y: shoulderR.y + level * (hipR.y - shoulderR.y),
        };
        const middle = { x: (l.x + r.x) / 2, y: (l.y + r.y) / 2 };
        const length = Math.hypot(r.x - l.x, r.y - l.y);
        const direction = {
          x: (r.x - l.x) / length,
          y: (r.y - l.y) / length,
        };

        return [-1, 1].map((sign) => {
          let steps = 0;
          for (;;) {
            const x = Math.round(middle.x + sign * (steps + 1) * direction.x);
            const y = Math.round(middle.y + sign * (steps + 1) * direction.y);
            if (x < 0 || x >= mask.width || y < 0 || y >= mask.height) break;
            if (!(confidence[y * mask.width + x] > threshold)) break;
            steps++;
          }
          return {
            x: middle.x + sign * steps * direction.x,
            y: middle.y + sign * steps * direction.y,
          };
        });
      });

      // Each girth as the perimeter of an ellipse whose breadth is the
      // length of the span and whose depth is in the assumed proportion
      // to it, by Ramanujan's approximation.
      const measured = spans.map(([start, end]) => {
        const a = (scale * Math.hypot(end.x - start.x, end.y - start.y)) / 2;
        const b = depth * a;
        return Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));
      });
      if (measured.every(Number.isFinite))
        girth = girth
          ? girth.map((g, i) => g + smoothing * (measured[i] - g))
          : measured;

      drawing.drawConnectors(landmarks, edges);
      drawing.drawLandmarks(keypoints.map((index) => landmarks[index]));

      context.save();
      context.scale(
        context.canvas.width / mask.width,
        context.canvas.height / mask.height,
      );
      context.strokeStyle = "lime";
      context.lineWidth = 4;
      context.beginPath();
      for (const [start, end] of spans) {
        context.moveTo(start.x, start.y);
        context.lineTo(end.x, end.y);
      }
      context.stroke();
      context.restore();
    }
    result.close();
  };
</script>

<svelte:head>
  <title>T-Shirt Size — PGConf.dev 2027</title>
</svelte:head>

<label>
  Height (cm)
  <input type="number" min="100" max="250" bind:value={stature} />
</label>

{#if girth}
  <p>
    Chest {girth[0].toFixed(0)} cm ({(girth[0] / 2.54).toFixed(0)} in) · Waist
    {girth[1].toFixed(0)} cm ({(girth[1] / 2.54).toFixed(0)} in)
  </p>
{/if}

<Camera bind:context {draw} />
