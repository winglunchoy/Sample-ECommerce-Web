interface StarRatingProps {
  rating?: string | null;
  count?: number;
}

export default function StarRating({ rating, count }: StarRatingProps) {
  const parsed = parseFloat(rating ?? "") || 0;
  const fullStars = Math.floor(parsed);
  const hasHalf = parsed - fullStars >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);

  return (
    <div className="star-row">
      <div className="stars">
        {Array.from({ length: fullStars }).map((_, i) => (
          <span key={`f${i}`} className="star">
            ★
          </span>
        ))}
        {hasHalf && <span className="star">½</span>}
        {Array.from({ length: emptyStars }).map((_, i) => (
          <span key={`e${i}`} className="star empty">
            ★
          </span>
        ))}
      </div>
      {rating && (
        <span style={{ fontSize: "13px", fontWeight: 600, color: "#c45500" }}>
          {parsed.toFixed(1)}
        </span>
      )}
      {count !== undefined && (
        <span className="rating-count">
          {count > 0 ? `(${count.toLocaleString()})` : "No ratings"}
        </span>
      )}
    </div>
  );
}
