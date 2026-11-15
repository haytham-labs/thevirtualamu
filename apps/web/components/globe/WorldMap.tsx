import { landShapes } from "./land";
import { projectX, projectY, VIEW_HEIGHT, VIEW_WIDTH } from "./projection";

/**
 * Server component: the ocean, the graticule and every country outline.
 *
 * Rendering this on the server keeps the coordinate data out of the client
 * bundle, and the map still has no tiles, no API key and no runtime fetch.
 */
export function WorldMap() {
  const shapes = landShapes();

  return (
    <>
      <defs>
        <radialGradient id="globe-glow" cx="50%" cy="42%" r="62%">
          <stop offset="0%" stopColor="#1e2b1b" stopOpacity="1" />
          <stop offset="70%" stopColor="#131a11" stopOpacity="1" />
          <stop offset="100%" stopColor="#0d110c" stopOpacity="1" />
        </radialGradient>
      </defs>

      <rect width={VIEW_WIDTH} height={VIEW_HEIGHT} fill="url(#globe-glow)" />

      {/* 30° meridians, 20° parallels, equator emphasised. */}
      <g stroke="rgba(232,207,148,0.10)" strokeWidth="0.3" fill="none">
        {[-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150].map((lon) => (
          <line
            key={`m${lon}`}
            x1={projectX(lon)}
            y1={0}
            x2={projectX(lon)}
            y2={VIEW_HEIGHT}
          />
        ))}
        {[-60, -40, -20, 20, 40, 60, 80].map((lat) => (
          <line
            key={`p${lat}`}
            x1={0}
            y1={projectY(lat)}
            x2={VIEW_WIDTH}
            y2={projectY(lat)}
            strokeDasharray="1.5 2.5"
          />
        ))}
      </g>
      <line
        x1={0}
        y1={projectY(0)}
        x2={VIEW_WIDTH}
        y2={projectY(0)}
        stroke="rgba(232,207,148,0.18)"
        strokeWidth="0.45"
        strokeDasharray="3 3"
      />

      <g
        fill="rgba(156,184,134,0.22)"
        stroke="rgba(232,207,148,0.28)"
        strokeWidth="0.32"
        strokeLinejoin="round"
        fillRule="evenodd"
      >
        {shapes.map((shape, index) => (
          <g key={index}>
            <path d={shape.d} />
            {shape.wraps ? <path d={shape.d} transform="translate(-360 0)" /> : null}
            {shape.wraps ? <path d={shape.d} transform="translate(360 0)" /> : null}
          </g>
        ))}
      </g>
    </>
  );
}
