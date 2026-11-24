"use client"

import { ReactNode, useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import SearchBar from "@modules/home/components/search-bar"
import type { Banner } from "../../../../types/banner"

// Home hero carousel — one slide per active "Home Hero" banner in admin.
//
// Each slide has a desktop (21:9) and a mobile (4:5) image and its own
// badge, headline, highlighted line, paragraph and two buttons; any blank
// text is simply not rendered. The search bar sits on every slide, and the
// cards (passed in as children) sit under the carousel and do not rotate.

const ROTATE_MS = 6000
const SWIPE_PX = 50
const DEFAULT_SHADE = "#05007F"
const DEFAULT_TEXT = "#FFFFFF"

const isExternal = (url: string) => /^(https?:|mailto:|tel:)/i.test(url)

/** "#abc" / "#aabbcc" → "#aabbcc", anything else → fallback. */
const hex6 = (value: string | null | undefined, fallback: string) => {
  const v = (value ?? "").trim()
  if (/^#[0-9a-f]{6}$/i.test(v)) return v
  if (/^#[0-9a-f]{3}$/i.test(v)) return "#" + v.slice(1).split("").map((c) => c + c).join("")
  return fallback
}

const HeroButton = ({
  href,
  label,
  primary,
  textColor,
}: {
  href: string
  label: string
  primary: boolean
  textColor: string
}) => {
  const className = primary
    ? "px-6 py-3 rounded-full bg-ceedmart-gold text-ceedmart-navy text-sm font-bold hover:brightness-95 transition-all"
    : "px-6 py-3 rounded-full border text-sm font-semibold hover:bg-white/10 transition-all"
  const style = primary ? undefined : { borderColor: `${textColor}40`, color: textColor }
  return isExternal(href) ? (
    <a href={href} className={className} style={style} target="_blank" rel="noopener noreferrer">
      {label}
    </a>
  ) : (
    <LocalizedClientLink href={href} className={className} style={style}>
      {label}
    </LocalizedClientLink>
  )
}

const Slide = ({ slide, active, first }: { slide: Banner; active: boolean; first: boolean }) => {
  const shade = hex6(slide.primary_color, DEFAULT_SHADE)
  const hasText = !!(slide.eyebrow || slide.headline || slide.headline_highlight || slide.subheadline)
  // Strong shade where text sits; light otherwise, enough for the search bar.
  const [a, b] = hasText ? ["E6", "99"] : ["99", "40"]
  return (
    <div
      className={`absolute inset-0 transition-opacity duration-700 ${active ? "opacity-100" : "opacity-0"}`}
      aria-hidden={!active}
    >
      <Image
        src={slide.image_url}
        alt={slide.alt_text ?? ""}
        fill
        sizes="100vw"
        priority={first}
        className="hidden small:block object-cover"
      />
      <Image
        src={slide.mobile_image_url || slide.image_url}
        alt={slide.alt_text ?? ""}
        fill
        sizes="100vw"
        priority={first}
        className="small:hidden object-cover"
      />
      {/* Legibility: shade from the left on desktop, from the bottom on phones. */}
      <div
        className="absolute inset-0 hidden small:block"
        style={{ background: `linear-gradient(to right, ${shade}${a} 0%, ${shade}${b} 45%, transparent 80%)` }}
      />
      <div
        className="absolute inset-0 small:hidden"
        style={{ background: `linear-gradient(to top, ${shade}${a} 0%, ${shade}${b} 55%, transparent 90%)` }}
      />
    </div>
  )
}

export default function HomeHeroCarousel({
  slides,
  children,
}: {
  slides: Banner[]
  /** Rendered under the slides, outside the rotation (the hero cards). */
  children?: ReactNode
}) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const touchX = useRef<number | null>(null)
  const count = slides.length

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReducedMotion(mq.matches)
    const onChange = () => setReducedMotion(mq.matches)
    mq.addEventListener?.("change", onChange)
    return () => mq.removeEventListener?.("change", onChange)
  }, [])

  const go = useCallback((by: number) => setIndex((i) => (i + by + count) % count), [count])

  useEffect(() => {
    if (paused || reducedMotion || count <= 1) return
    const t = setInterval(() => go(1), ROTATE_MS)
    return () => clearInterval(t)
  }, [paused, reducedMotion, count, go, index])

  const current = slides[index]
  const text = hex6(current.secondary_color, DEFAULT_TEXT)
  const showCta1 = !!(current.link_url && current.cta_1_label)
  const showCta2 = !!(current.cta_2_url && current.cta_2_label)

  return (
    <section
      className="relative w-full overflow-hidden bg-ceedmart-navy"
      aria-roledescription="carousel"
      aria-label="Featured offers"
    >
      <div
        className="relative"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setPaused(false)
        }}
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX
        }}
        onTouchEnd={(e) => {
          if (touchX.current === null || count <= 1) return
          const dx = e.changedTouches[0].clientX - touchX.current
          touchX.current = null
          if (Math.abs(dx) > SWIPE_PX) go(dx < 0 ? 1 : -1)
        }}
      >
        {slides.map((s, i) => (
          <Slide key={s.id} slide={s} active={i === index} first={i === 0} />
        ))}

        <div
          className="content-container relative flex flex-col justify-end small:justify-center min-h-[125vw] small:min-h-[min(42.86vw,720px)] pt-14 pb-16 small:py-20"
          aria-live={paused ? "polite" : "off"}
        >
          <div key={current.id} className="max-w-3xl animate-fade-in-top" style={{ color: text }}>
            {current.eyebrow && (
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-ceedmart-gold/15 text-ceedmart-gold text-xs font-semibold uppercase tracking-widest">
                <span className="w-1.5 h-1.5 rounded-full bg-ceedmart-gold" />
                {current.eyebrow}
              </span>
            )}
            {(current.headline || current.headline_highlight) && (
              <h1 className="mt-5 text-4xl small:text-6xl font-bold leading-[1.05] tracking-tight">
                {current.headline}
                {current.headline && current.headline_highlight && <br />}
                {current.headline_highlight && (
                  <span className="text-ceedmart-gold">{current.headline_highlight}</span>
                )}
              </h1>
            )}
            {current.subheadline && (
              <p className="mt-5 text-base small:text-xl leading-relaxed max-w-xl opacity-75">
                {current.subheadline}
              </p>
            )}
          </div>

          <div className="mt-8 max-w-xl w-full">
            <SearchBar />
          </div>

          {(showCta1 || showCta2) && (
            <div key={`cta-${current.id}`} className="mt-6 flex flex-wrap items-center gap-3">
              {showCta1 && (
                <HeroButton href={current.link_url!} label={current.cta_1_label!} primary textColor={text} />
              )}
              {showCta2 && (
                <HeroButton href={current.cta_2_url!} label={current.cta_2_label!} primary={false} textColor={text} />
              )}
            </div>
          )}
        </div>

        {count > 1 && (
          // Controls sit together at the bottom so they never cover slide text.
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous slide"
              className="hidden small:flex w-8 h-8 items-center justify-center rounded-full bg-black/25 text-white hover:bg-black/40 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="flex gap-1.5">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show slide ${i + 1} of ${count}`}
                  aria-current={i === index}
                  className={`h-1.5 rounded-full bg-white transition-all ${i === index ? "w-6 opacity-100" : "w-2 opacity-50"}`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next slide"
              className="hidden small:flex w-8 h-8 items-center justify-center rounded-full bg-black/25 text-white hover:bg-black/40 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {children && <div className="content-container relative pb-14 small:pb-20 pt-2">{children}</div>}
    </section>
  )
}
