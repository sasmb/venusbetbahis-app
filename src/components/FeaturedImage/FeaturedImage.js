import NextImage from 'next/image';

import ClassName from 'models/classname';

import styles from './FeaturedImage.module.scss';

// Featured images are the above-the-fold hero (LCP) on post/page templates.
// We render them with next/image so Vercel generates avif/webp + a responsive
// srcset, and `priority` preloads the hero to cut its LCP. `fill` slots the
// image into the existing aspect-ratio box defined in FeaturedImage.module.scss,
// so it works whether or not WP gave us intrinsic dimensions.
//
// WordPress exposes the image's alt text as `altText` (the call sites spread it
// in), so we map it to `alt` here — previously `alt` was always undefined and
// featured images shipped with an empty alt attribute.
const FeaturedImage = ({
  className,
  alt,
  altText,
  src,
  sourceUrl,
  caption,
  dangerouslySetInnerHTML,
  priority = true,
}) => {
  const featuredImageClassName = new ClassName(styles.featuredImage);

  featuredImageClassName.addIf(className, className);

  const imageUrl = src || sourceUrl;
  const captionHtml = dangerouslySetInnerHTML || caption;

  if (!imageUrl) return null;

  return (
    <figure className={featuredImageClassName.toString()}>
      <div>
        <NextImage
          src={imageUrl}
          alt={alt || altText || ''}
          fill
          sizes="(max-width: 768px) 100vw, 960px"
          priority={priority}
          style={{ objectFit: 'cover' }}
        />
      </div>
      {captionHtml && <figcaption dangerouslySetInnerHTML={{ __html: captionHtml }} />}
    </figure>
  );
};

export default FeaturedImage;
