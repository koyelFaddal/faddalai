type BrandMarkProps = {
  compact?: boolean;
  onClick: () => void;
};

const publicBasePath = process.env.NODE_ENV === "production" ? "/faddalai" : "";

const withPublicBasePath = (path: string) => {
  if (!publicBasePath || !path.startsWith("/") || path.startsWith(`${publicBasePath}/`)) return path;
  if (!path.startsWith("/asset/") && !path.startsWith("/assets/")) return path;
  return `${publicBasePath}${path}`;
};

export default function BrandMark({ compact = false, onClick }: BrandMarkProps) {
  const frameStyle = compact ? { height: 40, width: 150 } : { height: 90, width: 196 };
  const imageStyle = { height: "100%", width: "100%", objectFit: "contain" as const, objectPosition: "left center" };

  return (
    <div
      className="relative flex items-center overflow-hidden cursor-pointer"
      onClick={onClick}
      style={frameStyle}
    >
      <img
        alt="Faddal AI"
        className="absolute inset-0"
        decoding="async"
        height={205}
        loading="eager"
        src={withPublicBasePath("/asset/logos/faddalai_logo_optimized.webp")}
        style={imageStyle}
        width={392}
      />
    </div>
  );
}
