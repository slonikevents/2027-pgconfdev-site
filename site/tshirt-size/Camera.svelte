<script lang="ts">
  import type { Attachment } from "svelte/attachments";

  interface Props {
    // The drawing context of a canvas over the video, the same size as it.
    context: CanvasRenderingContext2D;

    // Called with the video on each animation frame while the camera is
    // playing, after the canvas is cleared.
    draw: (video: HTMLVideoElement) => void;
  }

  let { context = $bindable(), draw }: Props = $props();

  // The natural size of the video in pixels, or zero before it's known.
  let videoWidth = $state(0);
  let videoHeight = $state(0);

  // Plays the user's camera in the video and calls draw on each animation
  // frame.
  const camera: Attachment<HTMLVideoElement> = (video) => {
    // Aborted on cleanup. Setup registers the release of each resource as it's
    // acquired, and releases it right away instead if setup is already
    // aborted.
    const controller = new AbortController();
    const { signal } = controller;

    (async () => {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      const release = () => {
        for (const track of stream.getTracks()) track.stop();
      };
      if (signal.aborted) return release();
      signal.addEventListener("abort", release);

      video.srcObject = stream;
      await video.play();
      if (signal.aborted) return;

      // Clears the canvas and calls draw for the current frame, then schedules
      // itself for the next one until setup is aborted.
      const render = () => {
        if (signal.aborted) return;
        context.clearRect(0, 0, context.canvas.width, context.canvas.height);
        draw(video);
        requestAnimationFrame(render);
      };
      render();
    })();

    return () => controller.abort();
  };
</script>

<style>
  div {
    position: relative;
    width: fit-content;
  }

  video {
    display: block;
    max-width: 100%;
  }

  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
</style>

<div>
  <video muted playsinline bind:videoWidth bind:videoHeight {@attach camera}
  ></video>
  <canvas
    width={videoWidth}
    height={videoHeight}
    {@attach (canvas) => {
      context = canvas.getContext("2d")!;
    }}
  ></canvas>
</div>
