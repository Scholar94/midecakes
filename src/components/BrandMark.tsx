import React from 'react';

export type LogoVariation =
  | 'primary'
  | 'secondary'
  | 'horizontal'
  | 'stacked'
  | 'monogram'
  | 'symbol'
  | 'icon'
  | 'transparent'
  | 'light'
  | 'dark'
  | 'website'
  | 'app-icon'
  | 'favicon'
  | 'social';

interface BrandMarkProps {
  variation?: LogoVariation;
  className?: string;
  size?: number;
}

/**
 * Original vector emblem for MISS DAILY KAY:
 * Scalloped bridal-fan/rosette halo, double celebration arch, floral crown,
 * and interwoven "MDK" bespoke monogram.
 */
export function getBrandSvgString(variation: LogoVariation = 'primary'): string {
  const isDarkBg = variation === 'dark' || variation === 'app-icon' || variation === 'favicon' || variation === 'social';
  const bg = variation === 'transparent' ? 'none' : isDarkBg ? '#581D32' : variation === 'light' ? '#FFF9F0' : 'none';
  const primaryStroke = isDarkBg ? '#C9A35C' : '#581D32';
  const goldAccent = '#C9A35C';
  const roseAccent = '#B98278';
  const textPrimary = isDarkBg ? '#FFF9F0' : '#292323';
  const textSub = isDarkBg ? '#C9A35C' : '#581D32';

  const emblemPaths = `
    <g transform="translate(50,50)">
      <!-- Scalloped bridal fan & floral halo -->
      <circle cx="0" cy="0" r="42" fill="none" stroke="${goldAccent}" stroke-width="1.6" stroke-dasharray="3 2.5"/>
      <circle cx="0" cy="0" r="36" fill="${isDarkBg ? '#3f1222' : '#FFF9F0'}" stroke="${primaryStroke}" stroke-width="1.8"/>
      <!-- Radiating bridal fan ribs -->
      <path d="M-24 14 L0 -26 L24 14" fill="none" stroke="${goldAccent}" stroke-width="1.1" opacity="0.7"/>
      <path d="M-14 22 L0 -26 L14 22" fill="none" stroke="${roseAccent}" stroke-width="1" opacity="0.65"/>
      <!-- Floral crown crest -->
      <path d="M-8 -28 Q0 -35 8 -28 Q0 -23 -8 -28 Z" fill="${goldAccent}"/>
      <circle cx="0" cy="-31" r="2.2" fill="${primaryStroke}"/>
      <!-- Interwoven MDK Monogram -->
      <text x="0" y="6" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="20" letter-spacing="1.5" fill="${primaryStroke}">MDK</text>
      <path d="M-16 14 Q0 20 16 14" fill="none" stroke="${goldAccent}" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="0" cy="21" r="2" fill="${goldAccent}"/>
    </g>
  `;

  if (
    variation === 'monogram' ||
    variation === 'symbol' ||
    variation === 'icon' ||
    variation === 'app-icon' ||
    variation === 'favicon' ||
    variation === 'social'
  ) {
    const rx = variation === 'app-icon' ? '22' : variation === 'social' ? '50' : '12';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="MISS DAILY KAY Monogram">
      ${bg !== 'none' ? `<rect width="100" height="100" rx="${rx}" fill="${bg}"/>` : ''}
      ${emblemPaths}
    </svg>`;
  }

  if (variation === 'stacked' || variation === 'secondary') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 185" role="img" aria-label="MISS DAILY KAY Logo">
      ${bg !== 'none' ? `<rect width="280" height="185" rx="12" fill="${bg}"/>` : ''}
      <g transform="translate(90, 6)">${emblemPaths}</g>
      <text x="140" y="132" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="24" letter-spacing="3.5" fill="${textPrimary}">MISS DAILY KAY</text>
      <line x1="60" y1="143" x2="220" y2="143" stroke="${goldAccent}" stroke-width="1.2"/>
      <text x="140" y="162" text-anchor="middle" font-family="Arial, sans-serif" font-size="9" letter-spacing="2.2" fill="${textSub}">EVENTS · CAKES · CHOPS · CRAFTS</text>
    </svg>`;
  }

  // Primary, Horizontal, Website, Transparent, Light
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 104" role="img" aria-label="MISS DAILY KAY Primary Logo">
    ${bg !== 'none' ? `<rect width="380" height="104" rx="12" fill="${bg}"/>` : ''}
    <g transform="translate(4, 2)">${emblemPaths}</g>
    <text x="114" y="48" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="25" letter-spacing="2.5" fill="${textPrimary}">MISS DAILY KAY</text>
    <line x1="114" y1="58" x2="352" y2="58" stroke="${goldAccent}" stroke-width="1.2"/>
    <text x="114" y="76" font-family="Arial, sans-serif" font-size="9.5" letter-spacing="2.1" fill="${textSub}">CREATING BEAUTIFUL MOMENTS</text>
  </svg>`;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  variation = 'primary',
  className = '',
  size,
}) => {
  const isCompact =
    variation === 'monogram' ||
    variation === 'symbol' ||
    variation === 'icon' ||
    variation === 'app-icon' ||
    variation === 'favicon' ||
    variation === 'social';
  const isStacked = variation === 'stacked' || variation === 'secondary';
  const isDarkBg =
    variation === 'dark' ||
    variation === 'app-icon' ||
    variation === 'favicon' ||
    variation === 'social';

  const primaryStroke = isDarkBg ? '#C9A35C' : '#581D32';
  const goldAccent = '#C9A35C';
  const roseAccent = '#B98278';
  const innerFill = isDarkBg ? '#3F1222' : '#FFF9F0';

  const renderEmblem = () => (
    <g transform="translate(50,50)">
      <circle
        cx="0"
        cy="0"
        r="42"
        fill="none"
        stroke={goldAccent}
        strokeWidth="1.6"
        strokeDasharray="3 2.5"
      />
      <circle cx="0" cy="0" r="36" fill={innerFill} stroke={primaryStroke} strokeWidth="1.8" />
      <path d="M-24 14 L0 -26 L24 14" fill="none" stroke={goldAccent} strokeWidth="1.1" opacity="0.7" />
      <path d="M-14 22 L0 -26 L14 22" fill="none" stroke={roseAccent} strokeWidth="1" opacity="0.65" />
      <path d="M-8 -28 Q0 -35 8 -28 Q0 -23 -8 -28 Z" fill={goldAccent} />
      <circle cx="0" cy="-31" r="2.2" fill={primaryStroke} />
      <text
        x="0"
        y="6"
        textAnchor="middle"
        fontFamily="Georgia, serif"
        fontWeight="700"
        fontSize="20"
        letterSpacing="1.5"
        fill={primaryStroke}
      >
        MDK
      </text>
      <path d="M-16 14 Q0 20 16 14" fill="none" stroke={goldAccent} strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="0" cy="21" r="2" fill={goldAccent} />
    </g>
  );

  if (isCompact) {
    return (
      <svg
        viewBox="0 0 100 100"
        width={size || 40}
        height={size || 40}
        className={className}
        role="img"
        aria-label="MISS DAILY KAY Monogram"
      >
        {isDarkBg && (
          <rect
            width="100"
            height="100"
            rx={variation === 'social' ? 50 : 22}
            fill="#581D32"
          />
        )}
        {renderEmblem()}
      </svg>
    );
  }

  if (isStacked) {
    return (
      <svg
        viewBox="0 0 280 185"
        className={className}
        style={size ? { width: size, height: 'auto' } : undefined}
        role="img"
        aria-label="MISS DAILY KAY Stacked Logo"
      >
        {variation === 'secondary' && <rect width="280" height="185" rx="12" fill="#FFF9F0" />}
        <g transform="translate(90, 6)">{renderEmblem()}</g>
        <text
          x="140"
          y="132"
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontWeight="700"
          fontSize="24"
          letterSpacing="3.5"
          fill="#292323"
        >
          MISS DAILY KAY
        </text>
        <line x1="60" y1="143" x2="220" y2="143" stroke={goldAccent} strokeWidth="1.2" />
        <text
          x="140"
          y="162"
          textAnchor="middle"
          fontFamily="sans-serif"
          fontSize="9"
          letterSpacing="2.2"
          fill="#581D32"
        >
          EVENTS · CAKES · CHOPS · CRAFTS
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 380 104"
      className={className}
      style={size ? { width: size, height: 'auto' } : undefined}
      role="img"
      aria-label="MISS DAILY KAY Logo"
    >
      {variation === 'light' && <rect width="380" height="104" rx="12" fill="#FFF9F0" />}
      {isDarkBg && <rect width="380" height="104" rx="12" fill="#581D32" />}
      <g transform="translate(4, 2)">{renderEmblem()}</g>
      <text
        x="114"
        y="48"
        fontFamily="Georgia, serif"
        fontWeight="700"
        fontSize="25"
        letterSpacing="2.5"
        fill={isDarkBg ? '#FFF9F0' : '#292323'}
      >
        MISS DAILY KAY
      </text>
      <line x1="114" y1="58" x2="352" y2="58" stroke={goldAccent} strokeWidth="1.2" />
      <text
        x="114"
        y="76"
        fontFamily="sans-serif"
        fontSize="9.5"
        letterSpacing="2.1"
        fill={isDarkBg ? '#C9A35C' : '#581D32'}
      >
        CREATING BEAUTIFUL MOMENTS
      </text>
    </svg>
  );
};

export function downloadLogoSvg(variation: LogoVariation) {
  const svg = getBrandSvgString(variation);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `miss-daily-kay-logo-${variation}.svg`;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadLogoPng(variation: LogoVariation, width = 1024) {
  const svg = getBrandSvgString(variation);
  const img = new Image();
  const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  img.onload = () => {
    const aspect = img.height / img.width || 1;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = Math.round(width * aspect);
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const pngUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = `miss-daily-kay-logo-${variation}.png`;
      a.click();
    }
    URL.revokeObjectURL(url);
  };
  img.src = url;
}
