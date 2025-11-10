/**
 * Night Light Theme Configuration
 * 
 * Ultra-dim red color scheme designed to preserve night vision
 * and melatonin production during nighttime use.
 * 
 * Color Palette:
 * - Background: #1A0000 (deep red-black)
 * - Accents: #4D1010 (dark red)
 * - Text: #CC6666 (soft red)
 * - 20% overall brightness reduction
 */
export const nightLightTheme = {
  // Core backgrounds
  bgBase: '#1A0000',
  bgElevated: 'rgba(77, 16, 16, 0.8)',
  bgInteractive: '#4D1010',
  bgGlass: 'rgba(26, 0, 0, 0.9)',
  bgCard: 'rgba(77, 16, 16, 0.6)',

  // Text colors
  textPrimary: '#CC6666',
  textSecondary: '#B35555',
  textMuted: '#994444',

  // Status colors (muted red variants)
  statusSuccess: '#995555',
  statusWarning: '#AA5544',
  statusDanger: '#CC6666',
  statusAccent: '#AA4444',

  // Brightness reduction
  brightnessFilter: 'brightness(0.8)',
};

/**
 * Apply night light theme to document root
 */
export const applyNightLightTheme = () => {
  const root = document.documentElement;
  
  root.style.setProperty('--night-bg-base', nightLightTheme.bgBase);
  root.style.setProperty('--night-bg-elevated', nightLightTheme.bgElevated);
  root.style.setProperty('--night-bg-interactive', nightLightTheme.bgInteractive);
  root.style.setProperty('--night-bg-glass', nightLightTheme.bgGlass);
  root.style.setProperty('--night-bg-card', nightLightTheme.bgCard);
  
  root.style.setProperty('--night-text-primary', nightLightTheme.textPrimary);
  root.style.setProperty('--night-text-secondary', nightLightTheme.textSecondary);
  root.style.setProperty('--night-text-muted', nightLightTheme.textMuted);
  
  root.style.setProperty('--night-status-success', nightLightTheme.statusSuccess);
  root.style.setProperty('--night-status-warning', nightLightTheme.statusWarning);
  root.style.setProperty('--night-status-danger', nightLightTheme.statusDanger);
  root.style.setProperty('--night-status-accent', nightLightTheme.statusAccent);
};

/**
 * Remove night light theme from document root
 */
export const removeNightLightTheme = () => {
  const root = document.documentElement;
  const properties = [
    '--night-bg-base',
    '--night-bg-elevated',
    '--night-bg-interactive',
    '--night-bg-glass',
    '--night-bg-card',
    '--night-text-primary',
    '--night-text-secondary',
    '--night-text-muted',
    '--night-status-success',
    '--night-status-warning',
    '--night-status-danger',
    '--night-status-accent',
  ];
  
  properties.forEach(prop => root.style.removeProperty(prop));
};
