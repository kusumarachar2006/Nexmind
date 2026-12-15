import React, { ReactNode, ButtonHTMLAttributes } from 'react'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'hero' | 'heroOutline' | 'onDark' | 'outline' | 'secondary' | 'ghost'
  size?: 'default' | 'sm' | 'lg' | 'xl' | 'icon'
  asChild?: boolean
  children?: ReactNode
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'default', size = 'default', asChild = false, children, ...props }, ref) => {
    const base = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-highlight disabled:pointer-events-none disabled:opacity-50'

    const variants: Record<string, string> = {
      default: 'bg-primary text-primary-foreground shadow hover:bg-primary/90',
      hero: 'bg-primary text-primary-foreground shadow-button transition-all hover:-translate-y-0.5 hover:bg-primary/90',
      heroOutline: 'border border-primary/20 bg-card text-primary shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-secondary',
      onDark: 'bg-navy-deep-foreground text-navy-deep transition-all hover:-translate-y-0.5 hover:bg-white',
      outline: 'border border-border bg-background shadow-sm hover:bg-accent hover:text-accent-foreground',
      secondary: 'bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80',
      ghost: 'hover:bg-accent hover:text-accent-foreground',
    }

    const sizes: Record<string, string> = {
      default: 'h-9 px-4 py-2 text-sm',
      sm: 'h-8 rounded-md px-3 text-xs',
      lg: 'h-10 rounded-md px-6 text-sm',
      xl: 'h-12 rounded-lg px-6 text-base font-semibold',
      icon: 'h-9 w-9',
    }

    const classes = `${base} ${variants[variant] || variants.default} ${sizes[size] || sizes.default} ${className}`

    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(children as React.ReactElement<{ className?: string }>, {
        className: `${classes} ${(children.props as { className?: string }).className || ''}`.trim(),
      })
    }

    return (
      <button ref={ref} className={classes} {...props}>
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'
