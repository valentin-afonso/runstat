import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'link'

const VARIANT_CLASS: Record<Variant, string> = {
  // Accent fill with black text (contrast 6.9): the action the screen is aiming at.
  primary: 'min-h-11 rounded-full bg-accent px-5 font-semibold text-bg',
  secondary: 'min-h-11 rounded-full border border-rule px-5 text-ink',
  // Accent text is always underlined: the colour is never the only cue (D-056).
  link: 'text-accent underline decoration-1 underline-offset-3',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

export function Button({
  variant = 'primary',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`cursor-pointer transition-opacity duration-(--motion-fast) active:opacity-60 ${VARIANT_CLASS[variant]} ${className}`}
      {...props}
    />
  )
}
