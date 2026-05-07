'use client';

import React, { useState } from 'react';
import { ChevronLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface Flashcard {
  front: string;
  back: string;
}

interface FlashcardViewProps {
  cards: Flashcard[];
}

export const FlashcardView: React.FC<FlashcardViewProps> = ({ cards }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const handleNext = () => {
    // Record progress
    fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activityType: 'card_review', count: 1 })
    }).catch(console.error);

    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % cards.length);
    }, 150);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
    }, 150);
  };

  if (!cards || cards.length === 0) return null;

  const currentCard = cards[currentIndex];

  return (
    <div className="flex flex-col items-center space-y-8 w-full max-w-2xl mx-auto">
      {/* Progress */}
      <div className="w-full space-y-2">
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-primary h-2 rounded-full transition-all duration-300" 
            style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
          />
        </div>
        <div className="flex justify-between items-center text-sm font-medium text-text-muted">
          <span>Card {currentIndex + 1} of {cards.length}</span>
          <span>{Math.round(((currentIndex + 1) / cards.length) * 100)}% Complete</span>
        </div>
      </div>

      {/* Card Container */}
      <div 
        className="relative w-full aspect-[3/2] cursor-pointer perspective-1000"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div 
          className={cn(
            "relative w-full h-full transition-transform duration-500 preserve-3d shadow-lg rounded-xl border-2",
            isFlipped ? "rotate-y-180" : ""
          )}
        >
          {/* Front */}
          <div className="absolute inset-0 backface-hidden bg-surface rounded-xl flex items-center justify-center p-8 text-center">
            <div className="space-y-4">
              <span className="inline-block px-2 py-1 rounded bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider">Question</span>
              <h3 className="text-2xl font-bold text-text-primary leading-tight">{currentCard.front}</h3>
              <p className="text-xs text-text-muted mt-8">Click to flip and reveal answer</p>
            </div>
          </div>

          {/* Back */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 bg-primary/5 rounded-xl flex items-center justify-center p-8 text-center border-primary/20">
            <div className="space-y-4">
              <span className="inline-block px-2 py-1 rounded bg-secondary/10 text-secondary text-[10px] font-bold uppercase tracking-wider">Answer</span>
              <p className="text-xl text-text-primary leading-relaxed">{currentCard.back}</p>
              <p className="text-xs text-text-muted mt-8">Click to flip back</p>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center space-x-4 w-full">
        <Button 
          variant="secondary" 
          className="flex-1" 
          onClick={(e) => {
            e.stopPropagation();
            handlePrev();
          }}
        >
          <ChevronLeft className="mr-2 h-4 w-4" /> Previous
        </Button>
        <Button 
          className="flex-1" 
          onClick={(e) => {
            e.stopPropagation();
            handleNext();
          }}
        >
          Next <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
