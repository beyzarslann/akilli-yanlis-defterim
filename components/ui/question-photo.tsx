type QuestionPhotoProps = { src: string; alt: string };

// The photo as if glued into the notebook, slightly tilted.
export function QuestionPhoto({ src, alt }: QuestionPhotoProps) {
  return (
    // A plain <img>: next/image cannot fetch a blob: URL, and would store
    // copies of private photos behind signed URLs in its cache.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className="max-h-[45vh] max-w-full -rotate-1 rounded-md bg-[#F7F4EC] p-2 text-[#1B1B1B] shadow-[0_10px_24px_rgba(0,0,0,.25)] lg:max-h-[60vh]"
    />
  );
}
