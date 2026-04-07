declare module 'dom-to-image-more' {
  interface Options {
    scale?: number
    width?: number
    height?: number
    style?: Record<string, string>
    filter?: (node: Node) => boolean
    bgcolor?: string
    quality?: number
  }

  const domtoimage: {
    toPng(node: Node, options?: Options): Promise<string>
    toJpeg(node: Node, options?: Options): Promise<string>
    toSvg(node: Node, options?: Options): Promise<string>
    toBlob(node: Node, options?: Options): Promise<Blob>
    toPixelData(node: Node, options?: Options): Promise<Uint8ClampedArray>
  }

  export default domtoimage
}
