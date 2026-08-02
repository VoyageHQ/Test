import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 16, ...props }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 16 16",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    ...props,
  };
}

/* ---------------------------------------------------------------- Brand */

export function VercelLogo({ size = 22, ...props }: IconProps) {
  return (
    <svg
      height={size}
      viewBox="0 0 76 65"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M37.5274 0L75.0548 65H0L37.5274 0Z" fill="currentColor" />
    </svg>
  );
}

export function VercelWordmark({ height = 18, ...props }: SVGProps<SVGSVGElement> & { height?: number }) {
  return (
    <svg
      height={height}
      viewBox="0 0 283 64"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M141.04 16c-11.04 0-19 7.2-19 18s8.96 18 20 18c6.67 0 12.55-2.64 16.19-7.09l-7.65-4.42c-2.02 2.21-5.09 3.5-8.54 3.5-4.79 0-8.86-2.5-10.37-6.5h28.02c.22-1.12.35-2.28.35-3.5 0-10.79-7.96-17.99-19-17.99zm-9.46 14.5c1.25-3.99 4.67-6.5 9.45-6.5 4.79 0 8.21 2.51 9.45 6.5h-18.9zM248.72 16c-11.04 0-19 7.2-19 18s8.96 18 20 18c6.67 0 12.55-2.64 16.19-7.09l-7.65-4.42c-2.02 2.21-5.09 3.5-8.54 3.5-4.79 0-8.86-2.5-10.37-6.5h28.02c.22-1.12.35-2.28.35-3.5 0-10.79-7.96-17.99-19-17.99zm-9.45 14.5c1.25-3.99 4.67-6.5 9.45-6.5 4.79 0 8.21 2.51 9.45 6.5h-18.9zM200.24 34c0 6 3.92 10 10 10 4.12 0 7.21-1.87 8.8-4.92l7.68 4.43c-3.18 5.3-9.14 8.49-16.48 8.49-11.05 0-19-7.2-19-18s7.96-18 19-18c7.34 0 13.29 3.19 16.48 8.49l-7.68 4.43c-1.59-3.05-4.68-4.92-8.8-4.92-6.07 0-10 4-10 10zm82.48-29v46h-9V5h9zM36.95 0L73.9 64H0L36.95 0zm92.38 5l-27.71 48L73.91 5H84.3l17.32 30 17.32-30h10.39zm58.91 12v9.69c-1-.29-2.06-.49-3.2-.49-5.81 0-10 4-10 10V51h-9V17h9v9.2c0-5.08 5.91-9.2 13.2-9.2z" />
    </svg>
  );
}

export function NextjsLogo({ size = 16, ...props }: IconProps) {
  return (
    <svg height={size} width={size} viewBox="0 0 180 180" fill="none" {...props}>
      <mask id="nextmask" style={{ maskType: "alpha" }} maskUnits="userSpaceOnUse" x="0" y="0" width="180" height="180">
        <circle cx="90" cy="90" r="90" fill="black" />
      </mask>
      <g mask="url(#nextmask)">
        <circle cx="90" cy="90" r="87" fill="black" stroke="white" strokeWidth="6" />
        <path
          d="M149.508 157.52L69.142 54H54V125.97H66.1136V69.3836L139.999 164.845C143.333 162.614 146.509 160.165 149.508 157.52Z"
          fill="url(#nextpaint0)"
        />
        <rect x="115" y="54" width="12" height="72" fill="url(#nextpaint1)" />
      </g>
      <defs>
        <linearGradient id="nextpaint0" x1="109" y1="116.5" x2="144.5" y2="160.5" gradientUnits="userSpaceOnUse">
          <stop stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="nextpaint1" x1="121" y1="54" x2="120.799" y2="106.875" gradientUnits="userSpaceOnUse">
          <stop stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function GitHubIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg height={size} width={size} viewBox="0 0 16 16" fill="currentColor" {...props}>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

export function GitLabIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg height={size} width={size} viewBox="0 0 16 16" fill="currentColor" {...props}>
      <path d="M8 15.2L10.95 6.1H5.05L8 15.2Z" fill="#E24329" />
      <path d="M8 15.2L5.05 6.1H0.92L8 15.2Z" fill="#FC6D26" />
      <path d="M0.92 6.1L0.03 8.86a.61.61 0 00.22.68L8 15.2 0.92 6.1Z" fill="#FCA326" />
      <path d="M0.92 6.1H5.05L3.27 0.63a.31.31 0 00-.59 0L0.92 6.1Z" fill="#E24329" />
      <path d="M8 15.2L10.95 6.1h4.13L8 15.2Z" fill="#FC6D26" />
      <path d="M15.08 6.1l.89 2.76a.61.61 0 01-.22.68L8 15.2 15.08 6.1Z" fill="#FCA326" />
      <path d="M15.08 6.1h-4.13L12.73.63a.31.31 0 01.59 0L15.08 6.1Z" fill="#E24329" />
    </svg>
  );
}

export function BitbucketIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg height={size} width={size} viewBox="0 0 16 16" fill="currentColor" {...props}>
      <path d="M.78 1.13a.63.63 0 00-.63.73l2.17 13.17c.05.32.33.56.66.56h10.4c.24 0 .45-.18.49-.42l2.17-13.3a.63.63 0 00-.63-.74H.78zm8.83 9.52H6.42l-.86-4.5h4.83l-.78 4.5z" />
    </svg>
  );
}

/* ---------------------------------------------------------------- UI */

export const ChevronDown = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ChevronRight = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ChevronLeft = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ChevronUpDown = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5 6.5L8 3.5l3 3M5 9.5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ArrowRight = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M3 8h10m0 0l-4-4m4 4l-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ArrowUpRight = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5 11L11 5m0 0H6m5 0v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ArrowLeft = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M13 8H3m0 0l4-4M3 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Plus = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Cross = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Check = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M3 8.5l3.5 3.5L13 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Search = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="7.25" cy="7.25" r="4.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M10.75 10.75L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Sun = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="8" cy="8" r="3.25" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M8 1v1.5M8 13.5V15M15 8h-1.5M2.5 8H1M12.95 3.05l-1.06 1.06M4.11 11.89l-1.06 1.06M12.95 12.95l-1.06-1.06M4.11 4.11L3.05 3.05"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

export const Moon = (p: IconProps) => (
  <svg {...base(p)}>
    <path
      d="M14 9.5A6 6 0 016.5 2 6.001 6.001 0 108 14a6 6 0 006-4.5z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

export const Monitor = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="1.75" y="2.75" width="12.5" height="8.5" rx="1.25" stroke="currentColor" strokeWidth="1.5" />
    <path d="M5.5 14h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Globe = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" />
    <path d="M1.75 8h12.5" stroke="currentColor" strokeWidth="1.5" />
    <ellipse cx="8" cy="8" rx="2.75" ry="6.25" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const Box = (p: IconProps) => (
  <svg {...base(p)}>
    <path
      d="M8 1.75l5.5 3v6.5l-5.5 3-5.5-3v-6.5l5.5-3z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path d="M2.5 4.75L8 7.75l5.5-3M8 7.75v6.5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

export const Layers = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M8 1.75L14.25 5 8 8.25 1.75 5 8 1.75z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M1.75 8L8 11.25 14.25 8M1.75 11L8 14.25 14.25 11" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

export const Gauge = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M2 12a6 6 0 1112 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M8 12L11 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Activity = (p: IconProps) => (
  <svg {...base(p)}>
    <path
      d="M1.5 8h2.75L6 3.5l4 9 1.75-4.5h2.75"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const BarChart = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M3 13V9M8 13V4M13 13v-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Database = (p: IconProps) => (
  <svg {...base(p)}>
    <ellipse cx="8" cy="4" rx="5.25" ry="2.25" stroke="currentColor" strokeWidth="1.5" />
    <path d="M2.75 4v8c0 1.24 2.35 2.25 5.25 2.25s5.25-1.01 5.25-2.25V4" stroke="currentColor" strokeWidth="1.5" />
    <path d="M13.25 8c0 1.24-2.35 2.25-5.25 2.25S2.75 9.24 2.75 8" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const Settings = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="8" cy="8" r="2.25" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M8 1.75l1 1.9 2.1-.4.65 2.03 1.9 1-1 1.72 1 1.72-1.9 1-.65 2.03-2.1-.4-1 1.9-1-1.9-2.1.4-.65-2.03-1.9-1 1-1.72-1-1.72 1.9-1L4.9 3.25l2.1.4 1-1.9z"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
  </svg>
);

export const Terminal = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="1.75" y="2.75" width="12.5" height="10.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M4.5 6.5L6.5 8l-2 1.5M8.5 10h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Shield = (p: IconProps) => (
  <svg {...base(p)}>
    <path
      d="M8 1.5l5 2v4c0 3-2.1 5.7-5 7-2.9-1.3-5-4-5-7v-4l5-2z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

export const Lock = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M5.5 7V5a2.5 2.5 0 015 0v2" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const Users = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="6" cy="5.5" r="2.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M1.75 13.5a4.25 4.25 0 018.5 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M11 3.3a2.5 2.5 0 010 4.4M12.5 13.5a4.2 4.2 0 00-1.2-2.9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const User = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="8" cy="5.5" r="2.75" stroke="currentColor" strokeWidth="1.5" />
    <path d="M2.75 14a5.25 5.25 0 0110.5 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Clock = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 4.5V8l2.5 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const GitBranch = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="4.5" cy="3.5" r="1.75" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="4.5" cy="12.5" r="1.75" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="11.5" cy="5" r="1.75" stroke="currentColor" strokeWidth="1.5" />
    <path d="M4.5 5.25v5.5M11.5 6.75c0 2.25-1.75 3.5-4 3.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const GitCommit = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="8" cy="8" r="2.75" stroke="currentColor" strokeWidth="1.5" />
    <path d="M1.75 8h3.5M10.75 8h3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const GitPullRequest = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="4.5" cy="3.75" r="1.75" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="4.5" cy="12.25" r="1.75" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="11.5" cy="12.25" r="1.75" stroke="currentColor" strokeWidth="1.5" />
    <path d="M4.5 5.5v5M11.5 10.5V6.5a2 2 0 00-2-2H7.5m0 0l1.75-1.75M7.5 4.5l1.75 1.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ExternalLink = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M9 2.75h4.25V7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M13.25 2.75L7.5 8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M12 9.75v2.5a1.5 1.5 0 01-1.5 1.5h-6.5a1.5 1.5 0 01-1.5-1.5v-6.5a1.5 1.5 0 011.5-1.5h2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Copy = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="5.75" y="5.75" width="8.5" height="8.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M10.25 5.75v-2a1.5 1.5 0 00-1.5-1.5h-5a1.5 1.5 0 00-1.5 1.5v5a1.5 1.5 0 001.5 1.5h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const MoreHorizontal = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="3.5" cy="8" r="1.25" fill="currentColor" />
    <circle cx="8" cy="8" r="1.25" fill="currentColor" />
    <circle cx="12.5" cy="8" r="1.25" fill="currentColor" />
  </svg>
);

export const MoreVertical = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="8" cy="3.5" r="1.25" fill="currentColor" />
    <circle cx="8" cy="8" r="1.25" fill="currentColor" />
    <circle cx="8" cy="12.5" r="1.25" fill="currentColor" />
  </svg>
);

export const Trash = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M2.5 4h11M6 4V2.75h4V4M12.5 4l-.6 9.1a1.5 1.5 0 01-1.5 1.4H5.6a1.5 1.5 0 01-1.5-1.4L3.5 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Refresh = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M14 8a6 6 0 11-1.76-4.24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M13.5 1.5v3h-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Undo = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M2.5 8a6 6 0 111.76 4.24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M2.5 1.5v3h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Warning = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M8 2l6 11H2L8 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M8 6.5v3M8 11.5v.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Info = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 7.25v4M8 4.75v.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const CheckCircle = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" />
    <path d="M5.25 8.25l1.9 1.9 3.6-3.9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const XCircle = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" />
    <path d="M6 6l4 4M10 6l-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Loader = ({ size = 16, ...props }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    className={`animate-[spin_1s_linear_infinite] ${props.className ?? ""}`}
    {...props}
  >
    <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" opacity="0.25" />
    <path d="M14.25 8A6.25 6.25 0 008 1.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Command = (p: IconProps) => (
  <svg {...base(p)}>
    <path
      d="M5.5 10.5v1.5a1.5 1.5 0 11-1.5-1.5h8a1.5 1.5 0 11-1.5 1.5v-8a1.5 1.5 0 111.5 1.5H4A1.5 1.5 0 115.5 4v8"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </svg>
);

export const Bell = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 7a4 4 0 118 0c0 3 1 4.5 1 4.5H3S4 10 4 7z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M6.5 13.5a1.6 1.6 0 003 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Book = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M2.5 3a1.5 1.5 0 011.5-1.5h8.5a1 1 0 011 1v10a1 1 0 01-1 1H4a1.5 1.5 0 010-3h9" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

export const Code = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5.5 11.5L2 8l3.5-3.5M10.5 4.5L14 8l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Sparkles = (p: IconProps) => (
  <svg {...base(p)}>
    <path
      d="M6 1.5l1.1 2.9L10 5.5 7.1 6.6 6 9.5 4.9 6.6 2 5.5l2.9-1.1L6 1.5zM11.5 9l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8L9 11.5l1.8-.7.7-1.8z"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

export const Zap = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M9 1.5L3 9h4l-.5 5.5L13 7H9l0-5.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

export const Filter = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M2 3.5h12M4.5 8h7M6.5 12.5h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Grid = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="2" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5" />
    <rect x="9" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5" />
    <rect x="2" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5" />
    <rect x="9" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const List = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5.5 4h9M5.5 8h9M5.5 12h9M2 4h.01M2 8h.01M2 12h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Eye = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M1 8s2.5-4.5 7-4.5S15 8 15 8s-2.5 4.5-7 4.5S1 8 1 8z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const EyeOff = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M6.2 3.7A6.9 6.9 0 018 3.5C12.5 3.5 15 8 15 8a12 12 0 01-2.2 2.8M4.3 5.2A12 12 0 001 8s2.5 4.5 7 4.5c.9 0 1.7-.15 2.4-.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M2 2l12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Folder = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M1.75 4.5a1.5 1.5 0 011.5-1.5h2.6l1.4 1.75h5a1.5 1.5 0 011.5 1.5v5.25a1.5 1.5 0 01-1.5 1.5H3.25a1.5 1.5 0 01-1.5-1.5V4.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

export const File = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M9 1.75H4.5A1.5 1.5 0 003 3.25v9.5a1.5 1.5 0 001.5 1.5h7a1.5 1.5 0 001.5-1.5V5.75L9 1.75z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M9 1.75v4h4" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

export const CreditCard = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="1.75" y="3.25" width="12.5" height="9.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M1.75 6.5h12.5" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const Puzzle = (p: IconProps) => (
  <svg {...base(p)}>
    <path
      d="M6 2.5a1.5 1.5 0 013 0V4h2.5v2.5H13a1.5 1.5 0 010 3h-1.5V12H9v-1.5a1.5 1.5 0 00-3 0V12H3.5V9.5H2a1.5 1.5 0 010-3h1.5V4H6V2.5z"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </svg>
);

export const LogOut = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M6 14H3.5A1.5 1.5 0 012 12.5v-9A1.5 1.5 0 013.5 2H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M10.5 11L14 8l-3.5-3M14 8H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Cloud = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4.5 12.5a3 3 0 01-.4-5.97A4 4 0 0111.8 6.1 2.95 2.95 0 0111.5 12.5h-7z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

export const Cpu = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="4.5" y="4.5" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" />
    <path d="M6.5 1.5v3M9.5 1.5v3M6.5 11.5v3M9.5 11.5v3M1.5 6.5h3M1.5 9.5h3M11.5 6.5h3M11.5 9.5h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Play = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4.5 2.75l8 5.25-8 5.25V2.75z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

export const Key = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="5" cy="11" r="2.75" stroke="currentColor" strokeWidth="1.5" />
    <path d="M7 9L13.25 2.75M11 5l1.5 1.5M9.5 6.5L11 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Link = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M6.5 9.5a2.75 2.75 0 004 .2l2-2a2.75 2.75 0 00-3.9-3.9l-1 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M9.5 6.5a2.75 2.75 0 00-4-.2l-2 2a2.75 2.75 0 003.9 3.9l1-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Menu = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Download = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M8 1.75v8.5m0 0L4.75 7M8 10.25L11.25 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M2.25 11.5v1.25a1.5 1.5 0 001.5 1.5h8.5a1.5 1.5 0 001.5-1.5V11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const Star = (p: IconProps) => (
  <svg {...base(p)}>
    <path
      d="M8 1.75l1.9 3.9 4.3.63-3.1 3.03.73 4.28L8 11.57l-3.83 2.02.73-4.28-3.1-3.03 4.3-.63L8 1.75z"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </svg>
);

export const Rocket = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M6 10L3 9l1.5-3 2.6-.3M6 10l1 3 3-1.5.3-2.6" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M6 10l-2 4 4-2m-2-2c1.5-5 4.5-8.5 8-8.5 0 3.5-3.5 6.5-8 8.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);
