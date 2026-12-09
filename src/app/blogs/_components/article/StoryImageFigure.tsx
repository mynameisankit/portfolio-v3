import Image from 'next/image';
import { ConditionalRenderer } from '@/app/_components/ui/ConditionalRenderer';
import { getLetterboxCrop } from '@/data/blog/getLetterboxCrop';
import type { StoryImage } from '@/data/blog/sanityRepository';

export async function StoryImageFigure({ value }: { value: StoryImage }) {
  const crop = await getLetterboxCrop(value.url, value.height);
  const src = new URL(value.url);
  src.searchParams.set('w', '1460');
  src.searchParams.set('fit', 'max');
  src.searchParams.set('auto', 'format');
  if (crop) {
    src.searchParams.set('rect', [0, crop.top, value.width, crop.height].join(','));
  }

  return (
    <figure>
      <Image
        className="rounded-md"
        src={src.toString()}
        alt={value.alt}
        width={value.width}
        height={crop?.height ?? value.height}
      />
      <ConditionalRenderer shouldRender={!!value.caption}>
        <figcaption>{value.caption}</figcaption>
      </ConditionalRenderer>
    </figure>
  );
}
