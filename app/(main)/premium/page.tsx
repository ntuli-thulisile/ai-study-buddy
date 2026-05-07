'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Zap, Sparkles, Shield, Rocket } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function PremiumPage() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleUpgrade = async () => {
    setIsLoading(true);
    try {
      // In a real app, this would redirect to Stripe Checkout
      // For this demo, we'll call a mock checkout endpoint
      const res = await fetch('/api/premium/checkout', {
        method: 'POST',
      });
      
      const data = await res.json();
      
      if (res.ok) {
        // Mock redirect to success page
        router.push(data.url);
      }
    } catch (error) {
      console.error('Upgrade error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 py-10">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-extrabold text-text-primary tracking-tight">
          Level up your learning with <span className="text-primary">EasyStudy Premium</span>
        </h1>
        <p className="text-xl text-text-muted max-w-2xl mx-auto">
          Unlock unlimited uploads, advanced AI features, and priority processing to ace your exams faster.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 items-start">
        {/* Free Tier */}
        <div className="bg-surface border rounded-2xl p-8 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-text-muted uppercase tracking-wider">Free</h3>
            <div className="mt-2 flex items-baseline">
              <span className="text-4xl font-extrabold text-text-primary">$0</span>
              <span className="ml-1 text-text-muted">/month</span>
            </div>
          </div>
          
          <ul className="space-y-4">
            <FeatureItem text="5 uploads per month" />
            <FeatureItem text="50 flashcards per month" />
            <FeatureItem text="5 quizzes per month" />
            <FeatureItem text="Basic summaries" />
            <FeatureItem text="Standard processing speed" disabled />
            <FeatureItem text="Priority support" disabled />
          </ul>

          <Button variant="ghost" className="w-full border" disabled>
            Current Plan
          </Button>
        </div>

        {/* Premium Tier */}
        <div className="bg-surface border-2 border-primary rounded-2xl p-8 space-y-6 relative shadow-xl transform scale-105">
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest">
            Recommended
          </div>
          
          <div>
            <h3 className="text-lg font-bold text-primary uppercase tracking-wider">Premium</h3>
            <div className="mt-2 flex items-baseline">
              <span className="text-4xl font-extrabold text-text-primary">$9.99</span>
              <span className="ml-1 text-text-muted">/month</span>
            </div>
          </div>
          
          <ul className="space-y-4">
            <FeatureItem text="Unlimited uploads" premium />
            <FeatureItem text="Unlimited flashcards" premium />
            <FeatureItem text="Unlimited quizzes" premium />
            <FeatureItem text="Advanced explanations" premium />
            <FeatureItem text="Instant processing" premium />
            <FeatureItem text="Priority 24/7 support" premium />
          </ul>

          <Button 
            onClick={handleUpgrade} 
            className="w-full shadow-lg shadow-primary/25" 
            isLoading={isLoading}
          >
            Upgrade to Premium
          </Button>
          
          <p className="text-center text-xs text-text-muted">
            Secure payment via Stripe. Cancel anytime.
          </p>
        </div>
      </div>

      {/* Why Premium? */}
      <div className="grid sm:grid-cols-3 gap-8 pt-12 border-t">
        <Benefit 
          icon={Sparkles} 
          title="Advanced AI" 
          description="Get deeper insights and more accurate study materials with our premium-tuned models." 
        />
        <Benefit 
          icon={Shield} 
          title="Safe & Secure" 
          description="Your data is encrypted and private. We never share your learning materials." 
        />
        <Benefit 
          icon={Rocket} 
          title="Zero Limits" 
          description="No more counting uploads or generations. Focus entirely on your studies." 
        />
      </div>
    </div>
  );
}

function FeatureItem({ text, disabled, premium }: { text: string, disabled?: boolean, premium?: boolean }) {
  return (
    <li className={cn("flex items-center space-x-3", disabled ? "opacity-50" : "")}>
      <div className={cn(
        "flex-shrink-0 h-5 w-5 rounded-full flex items-center justify-center",
        premium ? "bg-primary/20" : "bg-gray-100"
      )}>
        <Check className={cn("h-3 w-3", premium ? "text-primary" : "text-gray-500")} />
      </div>
      <span className="text-sm text-text-primary">{text}</span>
    </li>
  );
}

function Benefit({ icon: Icon, title, description }: any) {
  return (
    <div className="text-center space-y-2">
      <div className="mx-auto h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
        <Icon className="h-6 w-6 text-primary" />
      </div>
      <h3 className="font-bold text-text-primary">{title}</h3>
      <p className="text-sm text-text-muted leading-relaxed">{description}</p>
    </div>
  );
}
