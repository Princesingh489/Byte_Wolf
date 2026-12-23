import { useEffect, useRef, useState } from "react";

// Original pen strokes for the interaction cue and crown.
function Sketches() {
  return <>
    <svg className="crown" viewBox="0 0 135 95" fill="none" stroke="currentColor"
      strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M29 77Q19 53 10 22Q27 30 47 48L63 7 80 48Q102 26 123 18L111 74Q78 67 29 77Z" />
      <path d="M37 89Q71 81 103 86" />
    </svg>
    <svg className="portrait-note" viewBox="0 0 163 125" fill="none" aria-hidden="true"
      stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round">
      <g transform="rotate(9,95,33) translate(15 1)">
        <path d="M16 15Q11 29 11 42M9 17C25 4 44 18 26 34Q20 39 10 41M35 29Q36 35 33 41Q40 26 46 27
          M60 28C57 22 47 30 46 38S56 40 60 29Q56 45 64 39
          M80 28C77 21 67 33 68 39S79 37 82 27C79 39 77 61 66 58S72 45 85 43
          M101 27L98 40Q111 18 107 40Q121 17 117 35Q116 42 123 38
          M125 35C135 34 138 24 131 26C121 29 122 49 141 35" />
      </g>
      <path d="M118 63C112 93 63 114 58 91S93 79 77 101C66 116 34 115 9 95M12 111 7 93 27 94"/>
    </svg>
  </>;
}

export default function Portrait() {
  const element = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = element.current!;
    const controller = new AbortController();
    import("./scene").then(({ mountPortrait }) =>
      mountPortrait(host, controller.signal, setReady)
    ).catch(() => {
      if (!controller.signal.aborted) setReady(false);
    });
    return () => controller.abort();
  }, []);

  return (
    <div className="portrait" ref={element} data-live={ready}
      role={ready ? "group" : undefined} tabIndex={ready ? 0 : undefined}
      aria-label={ready ? "3D portrait of Prince Kumar Singh. Drag or use arrow keys to turn. Press Home to reset or Enter to nod." : undefined}>
      <div className="portrait-disc" />
      <img className="portrait-photo" width="1200" height="960" fetchPriority="high"
        src="/portrait/prince.webp" alt={ready ? "" : "Prince Kumar Singh, founder of ByteWolf"} draggable={false}/>
      <Sketches />
    </div>
  );
}
