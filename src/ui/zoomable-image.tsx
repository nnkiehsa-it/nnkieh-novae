import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";
import { DecodedImage } from "./image";

/**
 * An image fitted to the screen: pinch, scroll or double-tap to look closer,
 * drag to move around. The space beside it closes the viewer.
 */
export function ZoomableImage({ alt, height, onDismiss, src, width }: {
  alt: string;
  height?: number;
  onDismiss: () => void;
  src: string;
  width?: number;
}) {
  return (
    <TransformWrapper centerOnInit doubleClick={{ mode: "toggle" }} maxScale={6} minScale={1}>
      <TransformComponent
        contentClass="!size-full place-items-center p-4"
        contentStyle={{ display: "grid" }}
        wrapperClass="!size-full"
        wrapperProps={{ onClick: (event) => { if (!(event.target instanceof HTMLImageElement)) onDismiss(); } }}
      >
        <DecodedImage
          alt={alt}
          className="max-h-[calc(100svh-2rem)] max-w-full rounded-tile object-contain"
          containerClassName="max-w-full place-items-center"
          height={height}
          src={src}
          width={width}
        />
      </TransformComponent>
    </TransformWrapper>
  );
}
