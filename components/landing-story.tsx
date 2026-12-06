import Image from 'next/image'
import { OFFER_ID, type StorySettings } from '../lib/landing'
import { RichText } from './rich-text'

type Props = { settings: StorySettings; sizes?: string; priority?: boolean }

/** Classes: landing-story, landing-story-media, landing-story-body e a de RichText. De uso geral: button. Atributo: data-flip. */
export function LandingStory({ settings, sizes = '(min-width: 900px) 50vw, 100vw', priority = false }: Props) {
  const { image, title, text = [], button } = settings
  if (!image && !title && !text.length) return null

  return (
    <section className="landing-story" data-flip={settings.image_position === 'right' || undefined}>
      {image && (
        <div className="landing-story-media">
          <Image src={image.url} alt={image.alt ?? ''} fill sizes={sizes} loading={priority ? 'eager' : undefined} fetchPriority={priority ? 'high' : undefined} />
        </div>
      )}
      <div className="landing-story-body">
        {title && <h2>{title}</h2>}
        {text.length > 0 && <RichText value={text} />}
        {button && (
          <a className="button" href={`#${OFFER_ID}`}>
            {button}
          </a>
        )}
      </div>
    </section>
  )
}
