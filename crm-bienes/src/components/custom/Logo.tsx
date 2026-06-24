interface LogoProps {
    size?: 'sm' | 'md' | 'lg'
    className?: string
}

const sizeMap = {
    sm: 'h-16 w-16',
    md: 'h-24 w-24',
    lg: 'h-36 w-36',
}

export const Logo = ({ size = 'md', className = '' }: LogoProps) => {
    return (
        <img
            src="/logo.png"
            alt="Aura Group - Inmobiliaria & Capital"
            className={`${sizeMap[size]} object-contain ${className}`}
        />
    )
}

export default Logo
