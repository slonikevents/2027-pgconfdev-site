<script lang="ts">
  import type { PoseLandmarker } from "@mediapipe/tasks-vision";
  import wasmLoaderPath from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
  import wasmBinaryPath from "@mediapipe/tasks-vision/vision_wasm_internal.wasm?url";
  import type { Attachment } from "svelte/attachments";

  const modelAssetPath =
    "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task";

  // The left shoulder, right shoulder, left hip, and right hip in the pose
  // landmark model.
  const keypoints = [11, 12, 23, 24];

  // The minimum confidence for detecting a pose and for counting a pixel as
  // part of the segmentation mask.
  const threshold = 0.5;

  // The minimum confidence for a pixel of the segmentation mask to connect its
  // neighbors to the torso.
  const connectivity = 0.8;

  // The heights of the chest and the waist as fractions of the way down from
  // the shoulders to the hips, from Drillis and Contini's body segment
  // proportions (shoulder 0.818, chest 0.720, waist 0.630, and hip 0.530 of
  // standing height).
  const levels = [0.34, 0.65];

  // The edges of the torso quadrilateral formed by the keypoints.
  const edges = [
    { start: 11, end: 12 },
    { start: 12, end: 24 },
    { start: 24, end: 23 },
    { start: 23, end: 11 },
  ];

  const camera: Attachment<HTMLCanvasElement> = (canvas) => {
    let landmarker: PoseLandmarker | undefined;
    let stream: MediaStream | undefined;
    let frame: number | undefined;
    let stopped = false;

    (async () => {
      const { DrawingUtils, PoseLandmarker } =
        await import("@mediapipe/tasks-vision");

      const model = await PoseLandmarker.createFromOptions(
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
      if (stopped) return model.close();
      landmarker = model;

      const media = await navigator.mediaDevices.getUserMedia({ video: true });
      if (stopped) {
        for (const track of media.getTracks()) track.stop();
        return;
      }
      stream = media;

      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.srcObject = media;
      await video.play();
      if (stopped) return;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext("2d")!;
      const drawing = new DrawingUtils(context);
      const scratch = new OffscreenCanvas(canvas.width, canvas.height);

      const render = () => {
        const result = model.detectForVideo(video, performance.now());

        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        for (const [pose, landmarks] of result.landmarks.entries()) {
          const mask = result.segmentationMasks![pose];

          // The left and right ends of the chest line, then of the waist line.
          const girths = levels.flatMap((level) =>
            [
              [11, 23],
              [12, 24],
            ].map(([shoulder, hip]) => ({
              ...landmarks[shoulder],
              x:
                landmarks[shoulder].x +
                level * (landmarks[hip].x - landmarks[shoulder].x),
              y:
                landmarks[shoulder].y +
                level * (landmarks[hip].y - landmarks[shoulder].y),
            })),
          );

          // The chest line and the waist line, each as coefficients [a, b, c]
          // such that a * x + b * y + c >= 0 on the side facing the other line.
          const bounds = [
            [0, 1, 2],
            [2, 3, 0],
          ].map((indices) => {
            const [p, q, r] = indices.map((index) => ({
              x: girths[index].x * mask.width,
              y: girths[index].y * mask.height,
            }));
            const [a, b] = [p.y - q.y, q.x - p.x];
            const sign = Math.sign(a * (r.x - p.x) + b * (r.y - p.y));
            return [sign * a, sign * b, -sign * (a * p.x + b * p.y)];
          });

          // Shade each pixel between the chest and waist lines whose
          // confidence is above the connectivity threshold and that's
          // connected through such pixels to the center of the region between
          // the chest line, the waist line, and the shoulder-to-hip lines. The
          // color runs from blue at the threshold to red at full confidence.
          const confidence = mask.getAsFloat32Array();
          const shading = new ImageData(mask.width, mask.height);
          const reached = new Uint8Array(mask.width * mask.height);
          const center = {
            x: Math.round(
              (mask.width * girths.reduce((s, g) => s + g.x, 0)) / 4,
            ),
            y: Math.round(
              (mask.height * girths.reduce((s, g) => s + g.y, 0)) / 4,
            ),
          };
          const pending =
            center.x >= 0 &&
            center.x < mask.width &&
            center.y >= 0 &&
            center.y < mask.height
              ? [center.y * mask.width + center.x]
              : [];
          while (pending.length > 0) {
            const i = pending.pop()!;
            if (reached[i]) continue;
            const [x, y] = [i % mask.width, Math.floor(i / mask.width)];
            if (
              !(confidence[i] > connectivity) ||
              !bounds.every(([a, b, c]) => a * x + b * y + c >= 0)
            )
              continue;
            reached[i] = 1;

            const t = (confidence[i] - threshold) / (1 - threshold);
            shading.data.set([255 * t, 0, 255 * (1 - t), 128], i * 4);

            if (x > 0) pending.push(i - 1);
            if (x < mask.width - 1) pending.push(i + 1);
            if (y > 0) pending.push(i - mask.width);
            if (y < mask.height - 1) pending.push(i + mask.width);
          }
          mask.close();
          scratch.getContext("2d")!.putImageData(shading, 0, 0);

          context.drawImage(scratch, 0, 0);

          drawing.drawConnectors(landmarks, edges);
          drawing.drawLandmarks(keypoints.map((index) => landmarks[index]));

          drawing.drawConnectors(
            girths,
            [
              { start: 0, end: 1 },
              { start: 2, end: 3 },
            ],
            { color: "yellow" },
          );
        }

        frame = requestAnimationFrame(render);
      };
      render();
    })();

    return () => {
      stopped = true;
      if (frame !== undefined) cancelAnimationFrame(frame);
      for (const track of stream?.getTracks() ?? []) track.stop();
      landmarker?.close();
    };
  };
</script>

<svelte:head>
  <title>T-Shirt Size — PGConf.dev 2027</title>
</svelte:head>

<canvas {@attach camera}></canvas>
