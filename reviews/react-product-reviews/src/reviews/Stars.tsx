/** Five stars, filled to the nearest half. The label carries the rating for screen readers. */
export function Stars({ rating, size = 16 }: { rating: number; size?: number }) {
  const rounded = Math.round(rating * 2) / 2
  return (
    <span className="cr-stars" role="img" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = rounded >= i ? 1 : rounded >= i - 0.5 ? 0.5 : 0
        return <Star key={i} fill={fill} size={size} />
      })}
    </span>
  )
}

function Star({ fill, size }: { fill: number; size: number }) {
  const id = `cr-star-${fill}`
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id={id}>
          <stop offset={`${fill * 100}%`} stopColor="var(--cr-star)" />
          <stop offset={`${fill * 100}%`} stopColor="var(--cr-star-empty)" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${id})`}
        d="M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.54L12 17.5l-5.87 3.08 1.12-6.54L2.5 9.41l6.56-.95L12 2.5z"
      />
    </svg>
  )
}
