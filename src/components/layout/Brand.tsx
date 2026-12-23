import Link from "next/link";
import { useEffect, useRef } from "react";

export default function Brand({ silver = false, compact = false }: { silver?: boolean; compact?: boolean }) {
  const link = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const anchor = link.current!;
    const abort = new AbortController();
    let started = false;
    let visible = false;
    let update: ((visible: boolean) => void) | undefined;

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update?.(visible);
      if (started || !visible) return;
      started = true;
      import("./wolf").then(({ mountWolf }) => mountWolf(anchor, silver, abort.signal))
        .then(setVisible => {
          update = setVisible;
          update?.(visible);
        })
        .catch(() => {
          // The transparent Blender render remains in place if 3D is unavailable.
          abort.abort();
        });
    });

    observer.observe(anchor);
    return () => {
      observer.disconnect();
      abort.abort();
    };
  }, [silver]);

  return (
    <Link ref={link} className="brand" data-compact={compact} href="/" aria-label="ByteWolf home">
      <span className="wolf-mark" aria-hidden="true">
        <img src="/wolf.png" width="64" height="64" alt="" />
      </span>
      <span className="brand-wordmark">Byte<span className="wolf-type">Wolf</span></span>
    </Link>
  );
}
