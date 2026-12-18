import { useId, type CSSProperties, type ReactNode } from "react";
import { ribbons, sceneStyles } from "./scene-assets";

/** Glass-ribbon background from the design example, wrapping the auth card. */
export function AuthScene({ children }: { children: ReactNode }) {
  const gradeId = "vesper-navy-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const sceneStyle = {
    "--vesper-grade": `url(#${gradeId})`,
    "--vesper-art": `url("${ribbons}")`,
  } as CSSProperties;

  return (
    <main className="vesper-scene" style={sceneStyle}>
      <style>{sceneStyles}</style>
      <svg className="vesper-grade" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <filter id={gradeId} colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values=".12 .70 .23 0 0   .28 .55 .23 0 0   .64 .25 .17 0 0   0 0 0 1 0" />
          </filter>
        </defs>
      </svg>
      <div className="vesper-atmosphere" aria-hidden="true" />
      {children}
    </main>
  );
}
