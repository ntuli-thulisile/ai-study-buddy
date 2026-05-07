'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle, PartyPopper, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function PremiumSuccessPage() {
  const [isConfirming, setIsConfirming] = useState(true);

  useEffect(() => {
    const confirmUpgrade = async () => {
      try {
        await fetch('/api/premium/confirm', { method: 'POST' });
        // Small delay for UX
        setTimeout(() => setIsConfirming(false), 1500);
      } catch (error) {
        console.error('Failed to confirm upgrade:', error);
        setIsConfirming(false);
      }
    };

    confirmUpgrade();
  }, []);

  if (isConfirming) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <Loader2 className="h-12 w-12 text-primary animate-spin" />
        <div className="text-center">
          <h1 className="text-2xl font-bold text-text-primary">Confirming your upgrade...</h1>
          <p className="text-text-muted">Setting up your Premium access.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8 text-center max-w-md mx-auto">
      <div className="p-6 bg-secondary/10 rounded-full animate-in zoom-in duration-500">
        <PartyPopper className="h-16 w-16 text-secondary" />
      </div>
      
      <div className="space-y-4">
        <h1 className="text-4xl font-extrabold text-text-primary tracking-tight">
          You&apos;re now Premium!
        </h1>
        <p className="text-lg text-text-muted">
          Welcome to the elite club. All limits have been removed from your account. Start studying smarter without boundaries!
        </p>
      </div>

      <div className="bg-surface border rounded-xl p-6 w-full space-y-4">
        <div className="flex items-center space-x-3 text-left">
          <CheckCircle className="h-5 w-5 text-secondary" />
          <span className="text-sm font-medium">Unlimited uploads unlocked</span>
        </div>
        <div className="flex items-center space-x-3 text-left">
          <CheckCircle className="h-5 w-5 text-secondary" />
          <span className="text-sm font-medium">Unlimited generation unlocked</span>
        </div>
        <div className="flex items-center space-x-3 text-left">
          <CheckCircle className="h-5 w-5 text-secondary" />
          <span className="text-sm font-medium">Priority processing enabled</span>
        </div>
      </div>

      <Link href="/dashboard" className="w-full">
        <Button className="w-full h-12 text-lg">
          Go to Dashboard
          <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
      </Link>
    </div>
  );
}
