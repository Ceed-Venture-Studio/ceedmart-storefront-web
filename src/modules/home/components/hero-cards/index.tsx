import type { ReactElement } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import type { HeroCard, HeroCardIcon } from "../../../../types/banner"

// The row of cards under the home hero — free delivery, support, … —
// edited in admin → Banners → Home hero cards (0–4 cards).

const stroke = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  className: "w-5 h-5",
} as const

const ICONS: Record<HeroCardIcon, ReactElement> = {
  delivery: (
    <svg {...stroke}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 7h11v10H3zM14 10h4l3 3v4h-7z" />
      <circle cx="7" cy="18" r="1.6" />
      <circle cx="17.5" cy="18" r="1.6" />
    </svg>
  ),
  support: (
    <svg {...stroke}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 13a8 8 0 0116 0v4a2 2 0 01-2 2h-1v-6h3M4 13v4a2 2 0 002 2h1v-6H4" />
    </svg>
  ),
  plane: (
    <svg {...stroke}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 2.5c.7 0 1.2.6 1.2 1.3v4.9l7.3 4.2v1.9l-7.3-2.1v4.2l2.1 1.5v1.6L12 19.2l-3.3.8v-1.6l2.1-1.5v-4.2L3.5 14.8v-1.9l7.3-4.2V3.8c0-.7.5-1.3 1.2-1.3z"
      />
    </svg>
  ),
  whatsapp: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.521-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884a9.82 9.82 0 016.988 2.896 9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.885-9.885 9.885M20.52 3.449C18.24 1.245 15.24 0 12.045 0 5.463 0 .104 5.334.101 11.892c0 2.096.549 4.142 1.595 5.945L0 24l6.305-1.654a11.94 11.94 0 005.71 1.454h.006c6.585 0 11.946-5.335 11.949-11.893a11.82 11.82 0 00-3.45-8.458" />
    </svg>
  ),
  tag: (
    <svg {...stroke}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12V4a1 1 0 011-1h8l9 9-9 9-9-9z" />
      <circle cx="7.5" cy="7.5" r="1.5" />
    </svg>
  ),
  shield: (
    <svg {...stroke}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 12l2.5 2.5 4.5-5" />
    </svg>
  ),
  clock: (
    <svg {...stroke}>
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 7v5l3 2" />
    </svg>
  ),
  star: (
    <svg {...stroke}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />
    </svg>
  ),
}

const COLS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 small:grid-cols-2",
  3: "grid-cols-1 small:grid-cols-3",
  4: "grid-cols-1 small:grid-cols-2 medium:grid-cols-4",
}

const isExternal = (url: string) => /^(https?:|mailto:|tel:)/i.test(url)

const Arrow = () => (
  <svg className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
  </svg>
)

const Card = ({ card }: { card: HeroCard }) => {
  const accent = card.accent_color
  const linked = !!card.link_url

  const inner = (
    <>
      <span
        className={
          "inline-flex items-center justify-center w-9 h-9 rounded-full " +
          (accent ? "bg-white/25 text-white" : "bg-ceedmart-gold/15 text-ceedmart-gold")
        }
      >
        {ICONS[card.icon] ?? ICONS.star}
      </span>
      <span className="mt-3 block">
        <span className="block text-white text-sm font-bold leading-snug">{card.title}</span>
        {card.body && (
          <span
            className={
              "mt-1 flex items-center gap-1 text-xs leading-relaxed " +
              (accent ? "text-white/85 font-medium" : "text-white/55")
            }
          >
            {card.body}
            {linked && <Arrow />}
          </span>
        )}
      </span>
    </>
  )

  const className =
    "group rounded-2xl px-5 py-5 flex flex-col justify-between " +
    (accent ? "" : "bg-white/[0.07] border border-white/10 backdrop-blur-sm ") +
    (linked ? "hover:brightness-95 transition-all" : "")
  const style = accent ? { backgroundColor: accent } : undefined

  if (card.link_url && isExternal(card.link_url)) {
    return (
      <a href={card.link_url} target="_blank" rel="noopener noreferrer" className={className} style={style}>
        {inner}
      </a>
    )
  }
  if (card.link_url) {
    return (
      <LocalizedClientLink href={card.link_url} className={className} style={style}>
        {inner}
      </LocalizedClientLink>
    )
  }
  return (
    <div className={className} style={style}>
      {inner}
    </div>
  )
}

export default function HeroCards({
  cards,
  className = "",
}: {
  cards: HeroCard[]
  className?: string
}) {
  if (!cards.length) return null
  return (
    <div className={`grid gap-3 ${COLS[Math.min(cards.length, 4)]} ${className}`}>
      {cards.slice(0, 4).map((card, i) => (
        <Card key={`${card.title}-${i}`} card={card} />
      ))}
    </div>
  )
}
