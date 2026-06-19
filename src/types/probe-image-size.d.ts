declare module "probe-image-size" {
  function probeImageSize(
    buffer: Buffer | Uint8Array
  ): Promise<{ width: number; height: number } | null>;
  export default probeImageSize;
}
