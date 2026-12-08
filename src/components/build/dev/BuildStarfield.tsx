type Star = Readonly<{
  left: number;
  top: number;
  size: number;
  delay: number;
  duration: number;
  bright: boolean;
}>;

export function BuildStarfield({
  stars,
  className,
  starClassName,
  brightClassName,
}: Readonly<{
  stars: readonly Star[];
  className: string;
  starClassName: string;
  brightClassName: string;
}>) {
  return (
    <div className={className} data-starfield="" aria-hidden="true">
      {stars.map((star, index) => (
        <span
          key={`star-${index}`}
          className={star.bright ? `${starClassName} ${brightClassName}` : starClassName}
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDelay: `${star.delay}s`,
            animationDuration: `${star.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
