const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };

export const CartIcon = (p) => (
  <svg viewBox="0 0 25 24" width="25" height="24" aria-hidden="true" {...p}>
    <path
      fill="currentColor"
      d="M0 0h5.093l.582 2.182H25l-3.919 12H8.317l-.535 2.182h15.735v2.181H5.046l1.331-5.442L3.459 2.182H0V0Zm4.276 21.818a2.138 2.138 0 1 1 4.276 0 2.138 2.138 0 0 1-4.276 0Zm14.965 0a2.138 2.138 0 1 1 4.276 0 2.138 2.138 0 0 1-4.276 0Z"
    />
  </svg>
);

export const MenuIcon = (p) => (
  <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" {...p}>
    <g fill="currentColor">
      <rect y="0" width="32" height="5.8" rx="2.9" />
      <rect y="13.1" width="32" height="5.8" rx="2.9" />
      <rect y="26.2" width="32" height="5.8" rx="2.9" />
    </g>
  </svg>
);

export const CloseIcon = (p) => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" {...p}>
    <path {...stroke} d="M3 3l18 18M21 3L3 21" />
  </svg>
);

export const MinusIcon = ({ size = 16, ...p }) => (
  <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden="true" {...p}>
    <path {...stroke} d="M2 8h12" />
  </svg>
);

export const PlusIcon = ({ size = 16, ...p }) => (
  <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden="true" {...p}>
    <path {...stroke} d="M2 8h12M8 2v12" />
  </svg>
);

export const TrashIcon = (p) => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" {...p}>
    <path {...stroke} d="M14.2 3.2v11.2c0 .9-.8 1.6-1.8 1.6H3.6c-1 0-1.8-.7-1.8-1.6V3.2M0 3.2h16M4.4 3.2V1.6c0-.9.8-1.6 1.8-1.6h3.6c1 0 1.8.7 1.8 1.6v1.6" />
  </svg>
);

export const BackArrow = (p) => (
  <svg viewBox="0 0 42.2 37.3" width="42" height="37" aria-hidden="true" {...p}>
    <path
      fill="currentColor"
      d="M39.494 16.206H9.242L22.459 4.21a2.354 2.354 0 0 0 0-3.491 2.86 2.86 0 0 0-3.819 0L.792 16.919a2.33 2.33 0 0 0 0 3.467L18.64 36.586a2.86 2.86 0 0 0 3.819 0 2.33 2.33 0 0 0 0-3.466L9.242 21.123h30.252c1.49 0 2.708-1.106 2.708-2.458 0-1.352-1.218-2.459-2.708-2.459Z"
    />
  </svg>
);

export const ChevronDown = (p) => (
  <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" {...p}>
    <path {...stroke} d="M5 7.5l5 5 5-5" />
  </svg>
);

export const ShieldIcon = (p) => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...p}>
    <path {...stroke} d="M8.6 11.2l1.8 1.8 3.7-3.6M18.7 13c0 4.6-3.2 6.9-7 8.2a1 1 0 0 1-.6 0C7.2 19.9 4 17.6 4 13V6.6c0-.5.4-.9.9-.9 1.8 0 4.1-1.1 5.7-2.5a1.1 1.1 0 0 1 1.4 0c1.6 1.4 3.9 2.5 5.7 2.5.5 0 .9.4.9.9V13Z" />
  </svg>
);

export const CheckCircleIcon = (p) => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...p}>
    <path {...stroke} d="M20.9 9.3A9.2 9.2 0 1 1 16.5 3.2M8.4 10.3l2.8 2.7 9.1-9.1" />
  </svg>
);

export const DocIcon = (p) => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...p}>
    <path {...stroke} d="M13.8 2H6.5A1.8 1.8 0 0 0 4.7 3.8v16.5a1.8 1.8 0 0 0 1.8 1.8h11a1.8 1.8 0 0 0 1.8-1.8v-11ZM13.8 2v4.6c0 .5.4.9.9.9h4.6M10.2 8.4H8.4M15.7 12.1H8.4M15.7 15.8H8.4" />
  </svg>
);

export const PinIcon = (p) => (
  <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" {...p}>
    <path {...stroke} d="M20.3 10.3c0 5.8-6.5 11.9-8.6 13.7a1.2 1.2 0 0 1-1.4 0c-2.2-1.8-8.6-7.9-8.6-13.7a9.3 9.3 0 0 1 18.6 0Zm-5.8 0a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z" transform="translate(1 -1)" />
  </svg>
);

export const AwardIcon = (p) => (
  <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" {...p}>
    <path {...stroke} d="M16 13.7l1.8 9.9a.6.6 0 0 1-1 .6l-4.1-3.1a1.2 1.2 0 0 0-1.4 0l-4.2 3.1a.6.6 0 0 1-1-.5L8 13.7M19 9A7 7 0 1 1 5 9a7 7 0 0 1 14 0Z" />
  </svg>
);

export const TruckIcon = (p) => (
  <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" {...p}>
    <path {...stroke} d="M11.7 15V5c0-.9-.7-1.7-1.7-1.7H3.3c-.9 0-1.6.8-1.6 1.7v9.2c0 .4.3.8.8.8h1.7m0 0a1.7 1.7 0 1 0 3.3 0 1.7 1.7 0 0 0-3.3 0Zm3.3 0h5m0 0a1.7 1.7 0 1 0 3.4 0 1.7 1.7 0 0 0-3.4 0Zm3.4 0h1.6c.5 0 .9-.4.9-.8v-3.1c0-.2-.1-.4-.2-.5l-2.9-3.6a1 1 0 0 0-.7-.3h-2.9" />
  </svg>
);

export const BadgeCheckIcon = (p) => (
  <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" {...p}>
    <path {...stroke} d="M7 10l2 2 4-4M1.9 6.6A4 4 0 0 1 6.6 1.8a4 4 0 0 1 6.8 0 4 4 0 0 1 4.8 4.8 4 4 0 0 1 0 6.8 4 4 0 0 1-4.8 4.7 4 4 0 0 1-6.7 0 4 4 0 0 1-4.8-4.7 4 4 0 0 1 0-6.8Z" />
  </svg>
);

export const LockIcon = (p) => (
  <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" {...p}>
    <path {...stroke} d="M4.4 9V5a5.6 5 0 0 1 11.2 0v4M2.2 9h15.6c1.2 0 2.2.9 2.2 2v7c0 1.1-1 2-2.2 2H2.2C1 20 0 19.1 0 18v-7c0-1.1 1-2 2.2-2Z" />
  </svg>
);

export const ReturnIcon = (p) => (
  <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" {...p}>
    <path {...stroke} d="M0 10A10 10 0 0 1 10 0a10.8 10.8 0 0 1 7.5 3l2.5 2.6V0m0 5.6h-5.6M20 10a10 10 0 0 1-10 10 10.8 10.8 0 0 1-7.5-3L0 14.4h5.6M0 14.4V20" />
  </svg>
);

export const CopyrightIcon = (p) => (
  <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true" {...p}>
    <circle cx="9" cy="9" r="6.8" fill="none" stroke="currentColor" strokeWidth="0.6" />
    <path d="M11.4 10.8a3 3 0 1 1 0-3.6" fill="none" stroke="currentColor" strokeWidth="0.6" strokeLinecap="round" />
  </svg>
);

export const EnvelopeIcon = (p) => (
  <svg viewBox="0 0 88 88" width="74" height="74" aria-hidden="true" {...p}>
    <rect x="4" y="16" width="80" height="58" rx="8" fill="var(--orange)" />
    <path d="M8 24l36 26 36-26" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const InstagramIcon = (p) => (
  <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" {...p}>
    <path {...stroke} d="M14.6 5.4h0M5.8 1.7h8.4a4.2 4.2 0 0 1 4.2 4.2v8.4a4.2 4.2 0 0 1-4.2 4.2H5.8a4.2 4.2 0 0 1-4.2-4.2V5.8a4.2 4.2 0 0 1 4.2-4.2Zm7.6 7.8a3.4 3.4 0 1 1-6.7 1 3.4 3.4 0 0 1 6.7-1Z" />
  </svg>
);

export const FacebookIcon = (p) => (
  <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" {...p}>
    <path {...stroke} d="M15 1.7h-2.5a4.2 4.2 0 0 0-4.2 4.2v2.5H5.8v3.3h2.5v6.7h3.4v-6.7h2.5l.8-3.3h-3.3V5.8c0-.4.4-.8.8-.8H15V1.7Z" />
  </svg>
);

export const XIcon = (p) => (
  <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" {...p}>
    <path {...stroke} d="M15 5L5 15M5 5l10 10" />
  </svg>
);

export const ConfirmShield = (p) => (
  <svg viewBox="0 0 129 188" width="129" height="187" aria-hidden="true" {...p}>
    <defs>
      <linearGradient id="confirm-shield" x1="0.5" y1="0" x2="0.5" y2="1">
        <stop offset="0" stopColor="#003e30" />
        <stop offset="0.57" stopColor="#1e9378" />
        <stop offset="1" stopColor="#15ffc8" />
      </linearGradient>
    </defs>
    <path
      fill="url(#confirm-shield)"
      stroke="#79FFC5"
      fillRule="evenodd"
      d="M64.48.38C58.37 22.82 33.83 39.34 4.49 39.34c-1.51 0-3.01-.04-4.49-.13v117.7c18.45 16.88 56.69 27.93 64.33 30.01 7.75-2.11 46.12-13.17 64.61-30.08V39.14c-1.48.09-2.98.13-4.49.13-29.35 0-53.88-16.52-59.9-38.59l-.07-.3Zm-37.69 99.3 31.14 21.01 46-55.75 11.85 9.77-54.88 66.52-42.7-28.82 8.59-12.73Z"
    />
  </svg>
);
