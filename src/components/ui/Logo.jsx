import blackLogoUrl from '../../assets/brand/logo-full-black.svg'
import whiteLogoUrl from '../../assets/brand/logo-full-white.svg'

// variant "light": black artwork for light surfaces (official Figma export).
// variant "dark":  white artwork for the charcoal brand panel.
// The white artwork is TEMPORARY. It is derived from the black artwork.
// Replace src/assets/brand/logo-full-white.svg with the official Figma export (Brand/Logo/White).
const sources = { light: blackLogoUrl, dark: whiteLogoUrl }

export default function Logo({ variant = 'light', width = 144, className }) {
  return <img src={sources[variant]} alt="IBTask" width={width} className={className ?? 'h-auto'} />
}
