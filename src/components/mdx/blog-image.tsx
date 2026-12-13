import Image from 'next/image';

interface BlogImageProps {
  src: string;
  alt: string;
  width: number | string;
  height: number | string;
  caption?: string;
}

export const BlogImage = ({
  src,
  alt,
  width,
  height,
  caption,
}: BlogImageProps) => {
  return (
    <figure className="my-8">
      <Image
        src={src}
        alt={alt}
        width={Number(width)}
        height={Number(height)}
        sizes="(max-width: 768px) 100vw, 768px"
        className="h-auto w-full rounded-lg"
      />
      {caption && (
        <figcaption className="mt-2.5 text-center font-mono text-xs text-faint">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};
