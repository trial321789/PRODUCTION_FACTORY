// Motion Canvas exporter that posts every rendered frame to the dev server,
// which writes it to render/frames/frame_XXXX.png.
export class CaptureExporter {
  async start(): Promise<void> {
    await fetch('/capture/start', {method: 'POST'});
  }

  async handleFrame(canvas: HTMLCanvasElement, frame: number): Promise<void> {
    const blob: Blob = await new Promise(resolve => {
      canvas.toBlob(b => resolve(b as Blob), 'image/png');
    });
    await fetch(`/capture/frame?n=${frame}`, {method: 'POST', body: blob});
  }

  async stop(): Promise<void> {}
}
