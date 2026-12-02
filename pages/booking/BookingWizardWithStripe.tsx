import React, { useState, useEffect } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe, Stripe } from '@stripe/stripe-js';
import { BookingWizard } from './BookingWizard';
import { useCurrency, useTheme } from '../../src/shared/hooks';

/**
 * Wrapper for BookingWizard that provides Stripe Elements context
 * Ensures Stripe is fully loaded before rendering
 */
export const BookingWizardWithStripe: React.FC = () => {
  const stripeKey = import.meta.env.VITE_REACT_APP_STRIPE_KEY;
  const currency = useCurrency();
  const { theme } = useTheme();
  const [stripe, setStripe] = useState<Stripe | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!stripeKey) {
      console.warn('[Stripe] No key configured (VITE_REACT_APP_STRIPE_KEY). Payment step will be unavailable.');
      return;
    }

    const loadStripeAsync = async () => {
      try {
        console.log('[Stripe] Loading with key:', stripeKey.substring(0, 20) + '...');
        const instance = await loadStripe(stripeKey);
        
        if (!instance) {
          throw new Error('Stripe failed to initialize');
        }
        
        console.log('[Stripe] Successfully loaded');
        setStripe(instance);
        setLoadError(null);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error('[Stripe] Failed to load:', message);
        setLoadError(`Stripe initialization failed: ${message}`);
      }
    };

    loadStripeAsync();
  }, [stripeKey]);

  const wizardElement = <BookingWizard />;

  // Show error if Stripe failed to initialize (key present but init failed)
  if (loadError) {
    return (
      <div className="p-8 bg-red-50 border border-red-200 rounded-lg">
        <h2 className="text-xl font-bold text-red-900 mb-2">Configuration Error</h2>
        <p className="text-red-700">{loadError}</p>
      </div>
    );
  }

  // While loading Stripe, show wizard without payment form
  if (!stripe) {
    return wizardElement;
  }

  // Stripe ready - wrap with Elements provider for hooks to work
  const elementsOptions = {
    mode: 'payment' as const,
    currency: currency.toLowerCase(),
    amount: 50000, // 500 in default currency for testing - will be replaced with actual booking amount
    appearance: {
      theme: theme === 'dark' ? ('night' as const) : ('stripe' as const),
      variables: theme === 'dark' ? { colorBackground: '#1f2937' } : undefined,
    }
  };

  return (
    // key remounts the Elements tree so the appearance theme applies on toggle
    <Elements key={theme} stripe={stripe} options={elementsOptions}>
      {wizardElement}
    </Elements>
  );
};
