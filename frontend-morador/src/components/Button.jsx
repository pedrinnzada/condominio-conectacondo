import { forwardRef } from 'react';

const Button = forwardRef(({ 
  variant = 'primary', 
  size = 'default', 
  children, 
  className, 
  style = {}, 
  ...props 
}, ref) => {
  const baseStyle = {
    border: 'none',
    borderRadius: 8,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    fontSize: 14,
    textDecoration: 'none',
    userSelect: 'none',
  };

  const variants = {
    primary: {
      background: 'var(--primary, #0066ff)',
      color: 'white',
      padding: '10px 20px',
      ':hover': { background: 'var(--primary-hover, #0052cc)' }
    },
    secondary: {
      background: 'transparent',
      color: 'var(--text, #fff)',
      border: '1px solid rgba(255,255,255,0.2)',
      padding: '10px 20px',
      ':hover': { background: 'rgba(255,255,255,0.1)' }
    },
    danger: {
      background: 'var(--danger, #ef4444)',
      color: 'white',
      padding: '6px 12px',
      fontSize: 13,
      ':hover': { background: 'var(--danger-hover, #dc2626)' }
    },
    outline: {
      background: 'transparent',
      color: 'var(--primary)',
      border: '1px solid var(--primary)',
      padding: '10px 20px',
      ':hover': { background: 'var(--primary, #0066ff)', color: 'white' }
    }
  };

  const sizes = {
    default: { padding: '10px 20px' },
    small: { padding: '6px 12px', fontSize: 13 },
    large: { padding: '12px 24px', fontSize: 15 }
  };

  const buttonStyle = {
    ...baseStyle,
    ...sizes[size],
    ...variants[variant],
    ...style
  };

  return (
    <button
      ref={ref}
      className={className}
      style={buttonStyle}
      {...props}
      onMouseEnter={(e) => {
        if (buttonStyle[':hover']) Object.assign(e.target.style, buttonStyle[':hover']);
        if (props.onMouseEnter) props.onMouseEnter(e);
      }}
      onMouseLeave={(e) => {
        Object.assign(e.target.style, { ...baseStyle, ...sizes[size], ...variants[variant] });
        if (props.onMouseLeave) props.onMouseLeave(e);
      }}
    >
      {children}
    </button>
  );
});

Button.displayName = 'Button';

export default Button;
