import { useState } from "react";

// Image dikhata hai. File na mile to broken icon ki jagah saaf box dikhata hai.
export default function Photo({ src, alt, className = "", eager = false }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-surface-container flex items-center justify-center px-4 text-center text-xs font-mono text-primary ${className}`}
      >
        {alt}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}