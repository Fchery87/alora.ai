/** @type {import('tailwindcss').Config} */
module.exports = {
	darkMode: ['class'],
	content: [
		'./pages/**/*.{ts,tsx}',
		'./components/**/*.{ts,tsx}',
		'./app/**/*.{ts,tsx}',
		'./src/**/*.{ts,tsx}',
	],
	// Enhanced accessibility and mobile-first configuration
	safelist: [
		// Focus utilities
		'focus:ring-2',
		'focus:ring-aqua-calm',
		'focus:ring-offset-2',
		// Touch target utilities
		'touch-target',
		'touch-target-sm',
		'touch-target-lg',
		// Safe area utilities
		'safe-top',
		'safe-bottom',
		'safe-left',
		'safe-right',
		'safe-all',
	],
	// Improve color contrast ratios
	future: {
		// Enable experimental features that improve accessibility
		hoverOnlyWhenSupported: true,
	},
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px',
			},
		},
		extend: {
			colors: {
				// Alora Enhanced Nighttime UI Colors - Optimized for 3 AM Readability
				'navy-twilight': '#0A1F3A',        // Deeper, more calming blue
				'deep-horizon': '#152A47',         // Softer contrast for backgrounds
				'aqua-calm': '#0F766E',            // Warmer teal for better emotional response
				'cloud-whisper': '#FFFFFF',        // Pure white for maximum readability
				'warm-cream': '#FFF2E5',           // Optional warm tone for secondary screens
				'soft-green-mist': '#10B981',      // Natural, calming green
				'amber-glow': '#F59E0B',           // Keep warm amber for gentle warnings
				'rose-blush': '#F87171',           // Softer red, less alarming
				
				// Legacy compatibility colors with improved contrast
				primary: {
					900: '#0C2B4E', // Navy Twilight
					700: '#1A3D64', // Deep Horizon  
					500: '#0E7490', // Aqua Calm - Improved contrast
					600: '#0891B2', // Aqua Calm 600
					400: '#06B6D4', // Aqua Calm 400
				},
				text: {
					primary: '#FFFFFF',        // Pure white for maximum readability
					secondary: '#E0E7FF',      // Soft blue-white for secondary text
					muted: '#94A3B8',          // Refined muted text
				},
				status: {
					success: '#22C55E',      // Soft Green Mist - Improved contrast
					warning: '#F59E0B',      // Amber Glow - Improved contrast
					danger: '#EF4444',       // Rose Blush - Improved contrast
					accent: '#0E7490',       // Aqua Calm - Improved contrast
				},
				bg: {
					base: '#0C2B4E',         // Navy Twilight
					interactive: '#1A3D64',  // Deep Horizon
					elevated: 'rgba(26, 61, 100, 0.8)',    // Semi-transparent deep horizon
					glass: 'rgba(12, 43, 78, 0.9)',        // Glass morphism
				},
				// Legacy semantic colors for backward compatibility
				semantic: {
					success: '#6FCF97',      // Soft Green Mist
					warning: '#FFCC80',      // Amber Glow
					danger: '#E57373',       // Rose Blush
				},
				background: {
					base: '#0C2B4E',         // Navy Twilight
					elevated: 'rgba(26, 61, 100, 0.8)',    // Semi-transparent
					interactive: '#1A3D64',  // Deep Horizon
				},
				neutral: {
					50: '#F8FAFC', // Primary text - Improved contrast
					100: '#F1F5F9', // Secondary text - Improved contrast
					400: '#94A3B8', // Disabled states - Improved contrast
					600: '#475569', // Subtle dividers - Improved contrast
					700: '#334155', // Darker text - Improved contrast
					800: '#1E293B', // Darkest text - Improved contrast
				},
				// Keep original shadcn colors for compatibility
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))',
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))',
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))',
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))',
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))',
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))',
				},
			},
			borderRadius: {
				// Alora Design System Radius - Enhanced for Mobile
				sm: '0.375rem',  // Small chips, badges
				md: '0.5rem',    // Sound cards, input fields
				lg: '0.75rem',   // Primary buttons, modals
				xl: '1rem',      // Playback control container
				'2xl': '1.5rem',  // Special elements
				full: '9999px',  // Circular buttons
				// Original shadcn compatibility
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)',
			},
			boxShadow: {
				// Alora Modern Design System Shadows - Enhanced for accessibility
				'sm': '0 1px 2px rgba(0, 0, 0, 0.05)',
				'md': '0 4px 6px rgba(0, 0, 0, 0.07)',
				'lg': '0 10px 15px rgba(0, 0, 0, 0.1)',
				'glow': '0 0 20px rgba(14, 116, 144, 0.3)', // Updated with improved aqua-calm
				'card': '0 2px 8px rgba(0, 0, 0, 0.3)', // Sound cards
				'button': '0 2px 4px rgba(0, 0, 0, 0.2)', // Buttons at rest
				'buttonActive': '0 4px 12px rgba(14, 116, 144, 0.4)', // Active button
				'modal': '0 8px 24px rgba(0, 0, 0, 0.5)', // Settings modal
				'focus': '0 0 0 4px rgba(14, 116, 144, 0.2)', // Focus ring
				'focus-inset': 'inset 0 0 0 2px var(--tw-ring-color)', // Inset focus ring
			},
			spacing: {
				// Alora Design System Spacing (8px Grid) - Enhanced for mobile
				'1': '4px',
				'2': '8px',
				'3': '12px',
				'4': '16px',
				'5': '20px',
				'6': '24px',
				'8': '32px',
				'10': '40px',
				'12': '48px',
				'16': '64px',
				'20': '80px',
				'24': '96px',
				'32': '128px',
				// Touch target spacing
				'touch': '44px',
				'touch-lg': '48px',
				'touch-sm': '36px',
				'touch-xl': '60px',
				'touch-huge': '80px',
				// Safe area spacing
				'safe-top': 'env(safe-area-inset-top)',
				'safe-bottom': 'env(safe-area-inset-bottom)',
				'safe-left': 'env(safe-area-inset-left)',
				'safe-right': 'env(safe-area-inset-right)',
			},
			fontFamily: {
				// Alora Design System Typography - Updated with Comfortaa & Montserrat
				primary: ['Montserrat', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
				primaryLight: ['Montserrat', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
				'font-primary-light': ['Montserrat', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
				display: ['Comfortaa', 'Montserrat', 'sans-serif'], // For headers & category text
				'font-display': ['Comfortaa', 'Montserrat', 'sans-serif'], // For headers & category text
			},
			fontSize: {
				// Alora Design System Font Sizes - Enhanced for 3 AM Readability
				'xs': ['12px', { lineHeight: '1.25', letterSpacing: '0.025em' }],
				'sm': ['14px', { lineHeight: '1.4', letterSpacing: '0.025em' }],
				'base': ['16px', { lineHeight: '1.5', letterSpacing: '0' }],
				'lg': ['18px', { lineHeight: '1.5', letterSpacing: '-0.01em' }],
				'xl': ['20px', { lineHeight: '1.4', letterSpacing: '-0.01em' }],
				'2xl': ['24px', { lineHeight: '1.25', letterSpacing: '-0.02em' }],
				'3xl': ['30px', { lineHeight: '1.2', letterSpacing: '-0.02em' }],
				'4xl': ['36px', { lineHeight: '1.2', letterSpacing: '-0.025em' }],
				'5xl': ['48px', { lineHeight: '1.1', letterSpacing: '-0.03em' }],
				// Enhanced typography hierarchy for better cognitive clarity
				'hero': ['40px', { lineHeight: '1.1', letterSpacing: '-0.02em', fontWeight: '600' }],
				'heading': ['32px', { lineHeight: '1.2', letterSpacing: '-0.025em', fontWeight: '600' }],
				'subheading': ['24px', { lineHeight: '1.25', letterSpacing: '-0.02em', fontWeight: '500' }],
				'body': ['16px', { lineHeight: '1.5', letterSpacing: '0', fontWeight: '400' }],
				'caption': ['14px', { lineHeight: '1.4', letterSpacing: '0.025em', fontWeight: '400' }],
				'small': ['12px', { lineHeight: '1.25', letterSpacing: '0.025em', fontWeight: '400' }],
			},
			animation: {
				// Alora Design System Animations
				'pulse-soft': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
				'fade-in': 'fadeIn 0.4s ease-out',
				'slide-up': 'slideUp 0.25s ease-out',
				'gentle-bounce': 'gentleBounce 0.6s cubic-bezier(0.25, 0.1, 0.25, 1)',
				'pulse-gentle': 'pulse-gentle 2s ease-in-out infinite',
				// Original shadcn animations
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
			},
			keyframes: {
				fadeIn: {
					'0%': { opacity: '0', transform: 'translateY(10px)' },
					'100%': { opacity: '1', transform: 'translateY(0)' },
				},
				slideUp: {
					'0%': { transform: 'translateY(8px)', opacity: '0' },
					'100%': { transform: 'translateY(0)', opacity: '1' },
				},
				gentleBounce: {
					'0%, 100%': { transform: 'scale(1)' },
					'50%': { transform: 'scale(0.95)' },
				},
				'pulse-gentle': {
					'0%, 100%': { opacity: '1' },
					'50%': { opacity: '0.8' },
				},
				// Original shadcn keyframes
				'accordion-down': {
					from: { height: 0 },
					to: { height: 'var(--radix-accordion-content-height)' },
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: 0 },
				},
			},
			backdropBlur: {
				'xs': '2px',
			},
		},
	},
	// Enhanced plugin configuration for accessibility
	plugins: [
		require('tailwindcss-animate'),
		// Add custom plugin for enhanced focus management
		function({ addUtilities }) {
			const newUtilities = {
				'.focus-ring': {
					'&:focus': {
						outline: '2px solid transparent',
						'outline-offset': '2px',
						'box-shadow': '0 0 0 4px rgba(14, 116, 144, 0.2)'
					},
					'&:focus-visible': {
						outline: '2px solid var(--tw-ring-color)',
						'outline-offset': '2px',
						'box-shadow': '0 0 0 4px rgba(14, 116, 144, 0.2)'
					}
				},
				'.focus-ring-inset': {
					'&:focus': {
						outline: '2px solid transparent',
						'outline-offset': '2px',
						'box-shadow': 'inset 0 0 0 2px rgba(14, 116, 144, 0.2)'
					},
					'&:focus-visible': {
						outline: '2px solid transparent',
						'outline-offset': '2px',
						'box-shadow': 'inset 0 0 0 2px var(--tw-ring-color)'
					}
				},
				'.touch-target': {
					'min-height': '44px',
					'min-width': '44px'
				},
				'.touch-target-sm': {
					'min-height': '36px',
					'min-width': '36px'
				},
				'.touch-target-lg': {
					'min-height': '48px',
					'min-width': '48px'
				},
				'.safe-top': {
					'padding-top': 'env(safe-area-inset-top)'
				},
				'.safe-bottom': {
					'padding-bottom': 'env(safe-area-inset-bottom)'
				},
				'.safe-left': {
					'padding-left': 'env(safe-area-inset-left)'
				},
				'.safe-right': {
					'padding-right': 'env(safe-area-inset-right)'
				},
				'.safe-all': {
					'padding-top': 'env(safe-area-inset-top)',
					'padding-right': 'env(safe-area-inset-right)',
					'padding-bottom': 'env(safe-area-inset-bottom)',
					'padding-left': 'env(safe-area-inset-left)'
				}
			}
			addUtilities(newUtilities)
		}
	],
	// Enhanced mobile configuration
	screens: {
		'xs': '475px',
		'sm': '640px',
		'md': '768px',
		'lg': '1024px',
		'xl': '1280px',
		'2xl': '1536px',
	},
	// Better default line heights for accessibility
	lineHeight: {
		'tight': '1.25',
		'snug': '1.375',
		'normal': '1.5',
		'relaxed': '1.625',
		'loose': '2',
	},
	// Enhanced letter spacing
	letterSpacing: {
		'tighter': '-0.05em',
		'tight': '-0.025em',
		'normal': '0',
		'wide': '0.025em',
		'wider': '0.05em',
		'widest': '0.1em',
	},
}