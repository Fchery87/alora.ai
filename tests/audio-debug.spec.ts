import { test, expect } from '@playwright/test';
import { SOUNDS } from '../src/types/audio';

test.describe('Audio Playback Debug Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Enable console logging to capture audio errors
    page.on('console', msg => {
      if (msg.type() === 'error') {
        console.error('Browser console error:', msg.text());
      }
    });

    // Enable request/response logging
    page.on('request', request => {
      if (request.url().includes('/audio/')) {
        console.log('Audio request:', request.url());
      }
    });

    page.on('response', response => {
      if (response.url().includes('/audio/')) {
        console.log('Audio response:', response.url(), response.status());
      }
    });

    // Navigate to the app
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('Check audio files exist and are accessible', async ({ page }) => {
    const audioFiles = SOUNDS.map(sound => sound.audioFile);
    
    for (const audioFile of audioFiles) {
      const response = await page.request.get(audioFile);
      console.log(`Testing ${audioFile}:`, response.status());
      
      if (response.status() !== 200) {
        console.error(`Audio file not accessible: ${audioFile} - Status: ${response.status()}`);
      }
      
      expect(response.status()).toBe(200);
    }
  });

  test('Test each sound selection and playback', async ({ page }) => {
    for (const sound of SOUNDS) {
      console.log(`\n=== Testing sound: ${sound.name} (${sound.id}) ===`);
      
      // Find and click the sound button
      const soundButton = page.locator(`[data-testid="sound-${sound.id}"], button:has-text("${sound.name}")`).first();
      
      if (await soundButton.isVisible()) {
        await soundButton.click();
        
        // Wait for any loading states
        await page.waitForTimeout(2000);
        
        // Check for error messages
        const errorElement = page.locator('[role="alert"], .error-message, [data-testid="error"]').first();
        const hasError = await errorElement.isVisible();
        
        if (hasError) {
          const errorText = await errorElement.textContent();
          console.error(`Error for ${sound.name}:`, errorText);
        }
        
        // Check if audio element is created and has correct src
        const audioElement = page.locator('audio').first();
        if (await audioElement.isVisible()) {
          const audioSrc = await audioElement.getAttribute('src');
          console.log(`Audio src for ${sound.name}:`, audioSrc);
          
          if (audioSrc && !audioSrc.includes(sound.audioFile)) {
            console.error(`Audio src mismatch for ${sound.name}. Expected: ${sound.audioFile}, Got: ${audioSrc}`);
          }
        }
        
        // Try to play if play button is available
        const playButton = page.locator('[data-testid="play-button"], button:has-text("Play"), button[aria-label*="play"]').first();
        if (await playButton.isVisible()) {
          await playButton.click();
          await page.waitForTimeout(3000);
          
          // Check for errors after play attempt
          const errorAfterPlay = await errorElement.isVisible();
          if (errorAfterPlay) {
            const errorTextAfterPlay = await errorElement.textContent();
            console.error(`Error after playing ${sound.name}:`, errorTextAfterPlay);
          }
        }
        
        // Clear any errors before next test
        if (hasError) {
          const dismissButton = page.locator('button[aria-label*="dismiss"], button:has-text("×"), button:has-text("Close")').first();
          if (await dismissButton.isVisible()) {
            await dismissButton.click();
          }
        }
        
        await page.waitForTimeout(1000);
      } else {
        console.warn(`Sound button not found for: ${sound.name}`);
      }
    }
  });

  test('Check browser audio context and permissions', async ({ page }) => {
    // Check if Web Audio API is supported
    const audioContextSupport = await page.evaluate(() => {
      return typeof AudioContext !== 'undefined' || typeof (window as any).webkitAudioContext !== 'undefined';
    });
    
    console.log('Web Audio API supported:', audioContextSupport);
    expect(audioContextSupport).toBe(true);
    
    // Check if we can create an audio context
    const canCreateAudioContext = await page.evaluate(() => {
      try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        const context = new AudioContext();
        const state = context.state;
        context.close();
        return state;
      } catch (error) {
        return (error as Error).message;
      }
    });
    
    console.log('Audio Context state:', canCreateAudioContext);
  });

  test('Check network connectivity and CORS issues', async ({ page }) => {
    // Check if we're online
    const isOnline = await page.evaluate(() => navigator.onLine);
    console.log('Browser online status:', isOnline);
    
    // Test a simple audio file fetch
    const testAudioFile = SOUNDS[0].audioFile;
    const response = await page.evaluate(async (audioFile) => {
      try {
        const response = await fetch(audioFile, { method: 'HEAD' });
        return {
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries())
        };
      } catch (error) {
        return {
          error: (error as Error).message
        };
      }
    }, testAudioFile);
    
    console.log('Audio file HEAD request:', response);
    
    if ('error' in response) {
      console.error('Network error accessing audio file:', response.error);
    } else {
      expect(response.status).toBe(200);
      
      // Check CORS headers
      const corsHeader = response.headers['access-control-allow-origin'];
      if (corsHeader) {
        console.log('CORS header present:', corsHeader);
      } else {
        console.warn('No CORS header found - this might cause issues in some browsers');
      }
    }
  });

  test('Check for JavaScript errors during audio operations', async ({ page }) => {
    const errors: string[] = [];
    
    page.on('pageerror', error => {
      errors.push(error.message);
      console.error('Page error:', error.message);
    });
    
    // Try to play first sound
    const firstSound = SOUNDS[0];
    const soundButton = page.locator(`[data-testid="sound-${firstSound.id}"], button:has-text("${firstSound.name}")`).first();
    
    if (await soundButton.isVisible()) {
      await soundButton.click();
      await page.waitForTimeout(2000);
      
      const playButton = page.locator('[data-testid="play-button"], button:has-text("Play"), button[aria-label*="play"]').first();
      if (await playButton.isVisible()) {
        await playButton.click();
        await page.waitForTimeout(3000);
      }
    }
    
    console.log('JavaScript errors encountered:', errors);
    
    // If there are errors, log them for debugging
    if (errors.length > 0) {
      console.error('JavaScript errors found during audio playback:');
      errors.forEach((error, index) => {
        console.error(`${index + 1}. ${error}`);
      });
    }
  });
});