import React from 'react';

interface IconProps {
  className?: string;
  active?: boolean;
}

/** Authentic Facebook Home House Icon (solid blue when active, crisp rounded outline when inactive) */
export const FbHomeIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', active = false }) =>
  active ? (
    <svg viewBox="0 0 28 28" className={className} fill="currentColor" aria-hidden="true">
      <path d="M25.825 12.29C25.824 12.289 25.823 12.288 25.821 12.286L15.027 2.937C14.752 2.675 14.392 2.527 14.012 2.527C13.632 2.527 13.272 2.675 12.997 2.937L2.199 12.286C2.197 12.288 2.196 12.289 2.194 12.29C1.503 12.92 1.298 13.947 1.693 14.801C2.088 15.654 2.992 16.143 3.922 15.998H4.633V23.437C4.633 24.576 5.557 25.5 6.696 25.5H10.5C11.052 25.5 11.5 25.052 11.5 24.5V18.5C11.5 17.948 11.948 17.5 12.5 17.5H15.5C16.052 17.5 16.5 17.948 16.5 18.5V24.5C16.5 25.052 16.948 25.5 17.5 25.5H21.304C22.443 25.5 23.367 24.576 23.367 23.437V15.998H24.078C25.008 16.143 25.912 15.654 26.307 14.801C26.702 13.947 26.497 12.92 25.825 12.29Z" />
    </svg>
  ) : (
    <svg viewBox="0 0 28 28" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M13.34 3.44a1 1 0 0 1 1.32 0l10 8.85a.9.9 0 0 1-.6 1.58h-1.81v9.38A1.75 1.75 0 0 1 20.5 25H16.5v-6.5a1.5 1.5 0 0 0-1.5-1.5h-2a1.5 1.5 0 0 0-1.5 1.5V25H7.5a1.75 1.75 0 0 1-1.75-1.75v-9.38H3.94a.9.9 0 0 1-.6-1.58l10-8.85Z" />
    </svg>
  );

/** Authentic Facebook Reels Icon (rounded clapperboard with play symbol) */
export const FbReelsIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', active = false }) =>
  active ? (
    <svg viewBox="0 0 28 28" className={className} fill="currentColor" aria-hidden="true">
      <path d="M7.75 3.5A4.25 4.25 0 0 0 3.5 7.75v12.5a4.25 4.25 0 0 0 4.25 4.25h12.5a4.25 4.25 0 0 0 4.25-4.25V7.75A4.25 4.25 0 0 0 20.25 3.5H7.75ZM9.85 5.25h3.55l1.8 3.25H11.65l-1.8-3.25Zm6.1 0h3.6l1.75 3.25h-3.55l-1.8-3.25ZM5.25 8.5V7.75c0-1.38 1.12-2.5 2.5-2.5h.35l1.8 3.25H5.25Zm7.25 4.66 6.08 3.5a.75.75 0 0 1 0 1.3l-6.08 3.5a.75.75 0 0 1-1.12-.65v-7a.75.75 0 0 1 1.12-.65Z" />
    </svg>
  ) : (
    <svg viewBox="0 0 28 28" className={className} fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.75" y="4" width="20.5" height="20" rx="4.5" />
      <path d="M4 9.25h20" />
      <path d="M9.75 4.25 12 9.25" />
      <path d="M16 4.25 18.25 9.25" />
      <path d="M12.25 13.75v6l5.25-3-5.25-3Z" fill="currentColor" stroke="none" />
    </svg>
  );

/** Colorful Facebook Reels Badge for Left Rail */
export const FbReelsColorIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="fb-reels-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FF7A59" />
        <stop offset="55%" stopColor="#F3425F" />
        <stop offset="100%" stopColor="#D6249F" />
      </linearGradient>
    </defs>
    <rect x="3" y="3.5" width="22" height="21" rx="5.5" fill="url(#fb-reels-grad)" />
    <path d="M3 9.5h22" stroke="#fff" strokeWidth="1.8" />
    <path d="M9.5 3.5 11.8 9.5M16.2 3.5 18.5 9.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M12 13.6a.8.8 0 0 1 1.2-.69l5.3 3.05a.8.8 0 0 1 0 1.38l-5.3 3.05A.8.8 0 0 1 12 19.7v-6.1Z" fill="#fff" />
  </svg>
);

/** Authentic Facebook Two-Person Friends Icon */
export const FbFriendsIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', active = false }) =>
  active ? (
    <svg viewBox="0 0 28 28" className={className} fill="currentColor" aria-hidden="true">
      <path d="M10.5 13.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm8.75.75a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5Zm-8.75 1.75c-3.8 0-7 2.15-7 5.25 0 1.1.85 1.75 1.95 1.75h10.1c1.1 0 1.95-.65 1.95-1.75 0-3.1-3.2-5.25-7-5.25Zm8.75.25c-1.15 0-2.22.31-3.1.85 1.28 1.08 2.1 2.55 2.1 4.15 0 .64-.16 1.22-.43 1.75h4.98c1 0 1.75-.6 1.75-1.6 0-2.8-2.4-5.15-5.3-5.15Z" />
    </svg>
  ) : (
    <svg viewBox="0 0 28 28" className={className} fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="10.5" cy="9.5" r="3.5" />
      <path d="M4 22.5c0-3.25 2.9-5.5 6.5-5.5s6.5 2.25 6.5 5.5" />
      <circle cx="19" cy="10.75" r="2.75" />
      <path d="M19 16.5c2.75 0 5 1.75 5 4.75" />
    </svg>
  );

/** Authentic Facebook Groups Circular Community Icon */
export const FbGroupsIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', active = false }) =>
  active ? (
    <svg viewBox="0 0 28 28" className={className} fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" clipRule="evenodd" d="M14 2.75C7.79 2.75 2.75 7.79 2.75 14S7.79 25.25 14 25.25 25.25 20.21 25.25 14 20.21 2.75 14 2.75Zm0 6a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2Zm-5.5 2.15a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2Zm11 0a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2ZM14 15.2c-2.25 0-4.2 1.25-4.4 3.45-.04.45.32.85.77.85h7.26c.45 0 .81-.4.77-.85-.2-2.2-2.15-3.45-4.4-3.45Zm-6.85 1.1c.26 0 .5.04.73.11-.52.68-.86 1.5-.94 2.41-.02.23.02.45.1.65H5.85a.7.7 0 0 1-.7-.72c.06-1.44 1-2.45 2-2.45Zm13.7 0c1 0 1.94 1.01 2 2.45a.7.7 0 0 1-.7.72h-1.19c.08-.2.12-.42.1-.65-.08-.91-.42-1.73-.94-2.41.23-.07.47-.11.73-.11Z" />
    </svg>
  ) : (
    <svg viewBox="0 0 28 28" className={className} fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="14" cy="14" r="10.25" />
      <circle cx="14" cy="11.2" r="2.35" />
      <path d="M9.6 19.2c.35-2.05 2.05-3.3 4.4-3.3s4.05 1.25 4.4 3.3" />
      <circle cx="8.7" cy="13.2" r="1.6" />
      <circle cx="19.3" cy="13.2" r="1.6" />
    </svg>
  );

/** Authentic Facebook Saved Bookmark Icon */
export const FbSavedIcon: React.FC<IconProps> = ({ className = 'w-6 h-6', active = false }) =>
  active ? (
    <svg viewBox="0 0 28 28" className={className} fill="currentColor" aria-hidden="true">
      <path d="M7.5 3.75A2.75 2.75 0 0 0 4.75 6.5v17.73c0 .9 1.02 1.41 1.74.87L14 19.48l7.51 5.62c.72.54 1.74.03 1.74-.87V6.5a2.75 2.75 0 0 0-2.75-2.75h-13Z" />
    </svg>
  ) : (
    <svg viewBox="0 0 28 28" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6.5 5.75A2 2 0 0 1 8.5 3.75h11a2 2 0 0 1 2 2v18.18a.75.75 0 0 1-1.2.6L14 19.8l-6.3 4.73a.75.75 0 0 1-1.2-.6V5.75Z" />
    </svg>
  );

/** Authentic Facebook 9-Dot Menu Icon */
export const FbMenuGridIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <circle cx="5" cy="5" r="2.1" />
    <circle cx="12" cy="5" r="2.1" />
    <circle cx="19" cy="5" r="2.1" />
    <circle cx="5" cy="12" r="2.1" />
    <circle cx="12" cy="12" r="2.1" />
    <circle cx="19" cy="12" r="2.1" />
    <circle cx="5" cy="19" r="2.1" />
    <circle cx="12" cy="19" r="2.1" />
    <circle cx="19" cy="19" r="2.1" />
  </svg>
);

/** Authentic Facebook Messenger Lightning Speech Bubble Icon */
export const FbMessengerIcon: React.FC<{
  className?: string;
  color?: boolean;
  cutoutColor?: string;
}> = ({
  className = 'w-5 h-5',
  color = false,
  cutoutColor = '#FFFFFF',
}) => (
  <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
    {color && (
      <defs>
        <linearGradient id="fb-msgr-grad" x1="15%" y1="90%" x2="85%" y2="10%">
          <stop offset="0%" stopColor="#0099FF" />
          <stop offset="60%" stopColor="#A033FF" />
          <stop offset="100%" stopColor="#FF5280" />
        </linearGradient>
      </defs>
    )}
    <path
      fill={color ? 'url(#fb-msgr-grad)' : 'currentColor'}
      d="M14 2.5C7.37 2.5 2 7.45 2 13.56c0 3.47 1.74 6.57 4.46 8.59V25.5l3.94-2.16c1.13.31 2.34.48 3.6.48 6.63 0 12-4.95 12-10.26C26 7.45 20.63 2.5 14 2.5Z"
    />
    <path
      fill={color ? '#FFFFFF' : cutoutColor}
      d="M15.2 16.52 12.14 13.26 6.18 16.52 12.74 9.56 15.86 12.82 21.74 9.56 15.2 16.52Z"
    />
  </svg>
);

/** Authentic Facebook Notification Bell Icon */
export const FbBellIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', active = false }) =>
  active ? (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 2.25a1.5 1.5 0 0 0-1.5 1.5v.39A6.75 6.75 0 0 0 5.25 10.5v4.34L3.69 16.6A1.25 1.25 0 0 0 4.62 18.75h14.76a1.25 1.25 0 0 0 .93-2.15l-1.56-1.76V10.5a6.75 6.75 0 0 0-5.25-6.36v-.39a1.5 1.5 0 0 0-1.5-1.5ZM9.35 19.75a2.75 2.75 0 0 0 5.3 0H9.35Z" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 2.5a1.25 1.25 0 0 0-1.25 1.25v.44A6.5 6.5 0 0 0 5.5 10.5v4.22l-1.45 1.63A1.15 1.15 0 0 0 4.91 18.25h14.18a1.15 1.15 0 0 0 .86-1.9l-1.45-1.63V10.5a6.5 6.5 0 0 0-5.25-6.31v-.44A1.25 1.25 0 0 0 12 2.5Zm-2.5 16.75a2.6 2.6 0 0 0 5 0h-5Z" />
    </svg>
  );

/** Authentic Facebook Thick Rounded Plus Icon */
export const FbPlusIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12 4a1.4 1.4 0 0 1 1.4 1.4v5.2h5.2a1.4 1.4 0 1 1 0 2.8h-5.2v5.2a1.4 1.4 0 1 1-2.8 0v-5.2H5.4a1.4 1.4 0 1 1 0-2.8h5.2V5.4A1.4 1.4 0 0 1 12 4Z" />
  </svg>
);

/** Authentic Facebook Search Magnifying Glass Icon */
export const FbSearchIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="10.75" cy="10.75" r="6.75" />
    <path d="m20 20-4.2-4.2" />
  </svg>
);

/** Authentic Facebook Rounded Thumbs-Up Icon */
export const FbThumbUpIcon: React.FC<IconProps> = ({ className = 'w-[18px] h-[18px]', active = false }) =>
  active ? (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M2.5 11.25A1.75 1.75 0 0 1 4.25 9.5h2.25v11H4.25a1.75 1.75 0 0 1-1.75-1.75v-7.5Zm5.5 9.25V9.35l3.23-5.85a1.55 1.55 0 0 1 2.13-.58c.66.4 1.01 1.15.88 1.9l-.64 3.68h5.35a2.15 2.15 0 0 1 2.11 2.55l-1.15 6.45a2.5 2.5 0 0 1-2.46 2.05H8Z" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6.75 10.5H4.25a1.25 1.25 0 0 0-1.25 1.25v7.5a1.25 1.25 0 0 0 1.25 1.25h2.5v-10Zm0 0 3.7-6.4a1.35 1.35 0 0 1 1.88-.47c.57.36.85 1.04.7 1.7l-.78 3.67h6.05a1.85 1.85 0 0 1 1.82 2.19l-1.08 6a2.25 2.25 0 0 1-2.21 1.81H6.75" />
    </svg>
  );

/** Authentic Facebook Comment Speech Bubble Icon */
export const FbCommentIcon: React.FC<IconProps> = ({ className = 'w-[18px] h-[18px]', active = false }) =>
  active ? (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 3C6.75 3 2.5 6.72 2.5 11.3c0 2.55 1.32 4.83 3.4 6.35-.14 1.15-.65 2.22-1.22 2.93-.22.27-.02.67.33.63 1.54-.17 3.24-.81 4.29-1.45.86.2 1.76.31 2.7.31 5.25 0 9.5-3.72 9.5-8.3S17.25 3 12 3Z" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3.5c-4.97 0-9 3.45-9 7.7 0 2.38 1.26 4.5 3.25 5.91-.13 1.02-.57 1.98-1.08 2.66 1.44-.18 3-.79 3.97-1.4.91.22 1.87.33 2.86.33 4.97 0 9-3.45 9-7.7s-4.03-7.5-9-7.5Z" />
    </svg>
  );

/** Authentic Facebook Curved Forward Share Arrow Icon */
export const FbShareIcon: React.FC<IconProps> = ({ className = 'w-[18px] h-[18px]', active = false }) =>
  active ? (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M13.5 3.95a.9.9 0 0 1 1.52-.65l7.15 6.8a1 1 0 0 1 0 1.45l-7.15 6.8a.9.9 0 0 1-1.52-.65v-3.55c-4.55.12-7.86 1.4-10.35 4.44-.36.44-1.07.14-.99-.42.84-5.95 4.8-10.22 11.34-10.95V3.95Z" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 4.25 21.25 11 14 17.75V14c-4.85 0-8.28 1.45-10.75 4.75.78-5.28 4.4-9.05 10.75-9.75V4.25Z" />
    </svg>
  );

/** Authentic Facebook "Photo/video" Colorful Green Icon */
export const FbPhotoColorIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <rect x="2.5" y="4.5" width="19" height="15" rx="3" fill="#45BD62" />
    <circle cx="8" cy="9.5" r="1.75" fill="#FFFFFF" />
    <path d="M5 17l4.35-4.4a1 1 0 0 1 1.42 0l2.38 2.38 2.55-2.9a1 1 0 0 1 1.52.03L19.5 17H5Z" fill="#FFFFFF" />
  </svg>
);

/** Authentic Facebook "Feeling/activity" Colorful Amber Smiley Icon */
export const FbFeelingColorIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" fill="#F7B928" />
    <circle cx="9" cy="10" r="1.25" fill="#4B3407" />
    <circle cx="15" cy="10" r="1.25" fill="#4B3407" />
    <path d="M8.3 14a4.2 4.2 0 0 0 7.4 0" fill="none" stroke="#4B3407" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/** Authentic Facebook Follow Signal Icon (RSS-style Follow icon) */
export const FbFollowIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" className={className} fill="currentColor" aria-hidden="true">
    <rect x="2.5" y="2.5" width="15" height="15" rx="3.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
    <circle cx="7" cy="13" r="1.35" />
    <path d="M6.2 9.4a4.4 4.4 0 0 1 4.4 4.4M6.2 6.2a7.6 7.6 0 0 1 7.6 7.6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

/** Authentic Facebook Following Checkmark-Signal Icon */
export const FbFollowingIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" className={className} fill="currentColor" aria-hidden="true">
    <rect x="2" y="2" width="16" height="16" rx="4" />
    <path d="M6.2 10.3 8.85 13 14 7.6" fill="none" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Authentic Facebook Profile Add-Friend Person+ Icon */
export const FbAddFriendIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M10 12a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm0 2c-4.1 0-7.5 2.25-7.5 5.4 0 .9.72 1.6 1.65 1.6h11.7c.93 0 1.65-.7 1.65-1.6 0-3.15-3.4-5.4-7.5-5.4Zm9.25-4V7.75a1 1 0 1 0-2 0V10H15a1 1 0 1 0 0 2h2.25v2.25a1 1 0 1 0 2 0V12H21.5a1 1 0 1 0 0-2h-2.25Z" />
  </svg>
);

/** Authentic Facebook Profile Friends-Check Person Icon */
export const FbFriendsCheckIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M10 12a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm0 2c-4.1 0-7.5 2.25-7.5 5.4 0 .9.72 1.6 1.65 1.6h11.7c.93 0 1.65-.7 1.65-1.6 0-3.15-3.4-5.4-7.5-5.4Zm11.7-4.55a1 1 0 0 0-1.42-.02L17.4 12.2l-1.15-1.12a1 1 0 1 0-1.4 1.43l1.86 1.82a1 1 0 0 0 1.4-.01l3.58-3.45a1 1 0 0 0 .01-1.42Z" />
  </svg>
);

/** Authentic Facebook Events Colorful Calendar Star Icon */
export const FbEventsColorIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <rect x="3" y="4.5" width="18" height="16.5" rx="3.2" fill="#FFFFFF" stroke="#E41E3F" strokeWidth="1.6" />
    <path d="M3 7.7A3.2 3.2 0 0 1 6.2 4.5h11.6A3.2 3.2 0 0 1 21 7.7V9.5H3V7.7Z" fill="#E41E3F" />
    <path d="m12 11.4.85 1.72 1.9.28-1.38 1.34.33 1.9-1.7-.9-1.7.9.33-1.9-1.38-1.34 1.9-.28L12 11.4Z" fill="#E41E3F" />
  </svg>
);

/** Authentic Facebook Globe Audience Icon */
export const FbGlobeIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 16 16" className={className} fill="currentColor" aria-hidden="true">
    <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm4.93 5.25h-2.16a10.4 10.4 0 0 0-.9-2.97A5.52 5.52 0 0 1 12.93 6.25ZM8 2.58c.68.88 1.2 2.2 1.44 3.67H6.56C6.8 4.78 7.32 3.46 8 2.58ZM2.65 9.25A5.46 5.46 0 0 1 2.5 8c0-.43.05-.85.15-1.25h2.46c-.07.41-.11.83-.11 1.25s.04.84.11 1.25H2.65Zm.42 1.5h2.16c.22 1.1.54 2.13.9 2.97a5.52 5.52 0 0 1-3.06-2.97Zm2.16-5.5H3.07a5.52 5.52 0 0 1 3.06-2.97c-.36.84-.68 1.87-.9 2.97ZM8 13.42c-.68-.88-1.2-2.2-1.44-3.67h2.88c-.24 1.47-.76 2.79-1.44 3.67Zm1.6-4.17H6.4a8.9 8.9 0 0 1-.12-1.25c0-.43.04-.85.12-1.25h3.2c.08.4.12.82.12 1.25s-.04.85-.12 1.25Zm.27 4.47c.36-.84.68-1.87.9-2.97h2.16a5.52 5.52 0 0 1-3.06 2.97Zm1.02-4.47c.07-.41.11-.83.11-1.25s-.04-.84-.11-1.25h2.46c.1.4.15.82.15 1.25s-.05.85-.15 1.25h-2.46Z" />
  </svg>
);

/** Authentic Facebook Profile Solid Silhouette Icon */
export const FbUserIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', active = false }) =>
  active ? (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="8" r="4.25" />
      <path d="M4.5 19.5c0-3.35 3.36-5.5 7.5-5.5s7.5 2.15 7.5 5.5a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5Z" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8.25" r="3.75" />
      <path d="M5 19.75c0-3.1 3.13-5.25 7-5.25s7 2.15 7 5.25" />
    </svg>
  );
