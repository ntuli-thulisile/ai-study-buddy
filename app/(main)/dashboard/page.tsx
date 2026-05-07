'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  FileText, 
  Brain, 
  Trophy, 
  Flame, 
  ArrowRight,
  Plus
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { MaterialCard } from '@/components/features/MaterialCard';
import { cn } from '@/lib/utils';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    materialsCount: 0,
    cardsReviewed: 0,
    quizzesTaken: 0,
    streak: 0
  });
  const [recentMaterials, setRecentMaterials] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const materialsRes = await fetch('/api/materials');
        // progress endpoint might not be ready, using fallback for now
        const progressRes = await fetch('/api/progress').catch(() => ({ ok: false }));

        if (materialsRes.ok) {
          const materials = await materialsRes.json();
          setRecentMaterials(materials.slice(0, 2));
          setStats(prev => ({ ...prev, materialsCount: materials.length }));
        }

        if (progressRes && 'ok' in progressRes && progressRes.ok) {
          // const progress = await progressRes.json();
          // Map progress data to stats
        } else {
          // Fallback stats for demonstration
          setStats(prev => ({
            ...prev,
            cardsReviewed: 12,
            quizzesTaken: 2,
            streak: 1
          }));
        }
      } catch (error) {
        console.error('Dashboard data fetch error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">Welcome back!</h1>
          <p className="text-text-muted mt-1">Here&apos;s what&apos;s happening with your studies.</p>
        </div>
        <Link href="/materials">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Material
          </Button>
        </Link>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Materials" 
          value={stats.materialsCount} 
          icon={FileText} 
          color="text-primary" 
          bgColor="bg-primary/10" 
        />
        <StatCard 
          title="Cards Reviewed" 
          value={stats.cardsReviewed} 
          icon={Brain} 
          color="text-secondary" 
          bgColor="bg-secondary/10" 
        />
        <StatCard 
          title="Quizzes Taken" 
          value={stats.quizzesTaken} 
          icon={Trophy} 
          color="text-accent" 
          bgColor="bg-accent/10" 
        />
        <StatCard 
          title="Current Streak" 
          value={`${stats.streak} days`} 
          icon={Flame} 
          color="text-error" 
          bgColor="bg-error/10" 
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Recent Materials */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-text-primary">Recent Materials</h2>
            <Link href="/materials" className="text-sm font-medium text-primary hover:underline flex items-center">
              View all <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
          
          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {[1, 2].map(i => <div key={i} className="h-40 bg-gray-100 animate-pulse rounded-lg" />)}
            </div>
          ) : recentMaterials.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {recentMaterials.map(m => (
                <MaterialCard 
                  key={m.id} 
                  material={m} 
                  onStudy={(id) => window.location.href = `/study/${id}`} 
                />
              ))}
            </div>
          ) : (
            <div className="bg-surface border-2 border-dashed rounded-lg p-12 text-center">
              <p className="text-text-muted mb-4">No materials uploaded yet.</p>
              <Link href="/materials">
                <Button variant="secondary">Upload your first document</Button>
              </Link>
            </div>
          )}
        </div>

        {/* Quick Actions / Tips */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-text-primary">Study Tips</h2>
          <div className="bg-primary text-white rounded-lg p-6 space-y-4">
            <h3 className="font-bold text-lg">Active Recall</h3>
            <p className="text-sm opacity-90">
              Try testing yourself with quizzes before reading your notes. It helps strengthen memory pathways!
            </p>
            <Button className="bg-white text-primary hover:bg-gray-100 w-full h-9">
              Learn more
            </Button>
          </div>
          
          <div className="bg-surface border rounded-lg p-6">
            <h3 className="font-bold mb-2 text-text-primary text-lg">Need help?</h3>
            <p className="text-sm text-text-muted mb-4">
              Check out our documentation or contact support if you have any questions.
            </p>
            <Button variant="ghost" className="w-full justify-start px-0 text-primary h-9">
              Visit Help Center
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color, bgColor }: any) {
  return (
    <div className="bg-surface border rounded-lg p-6 flex items-center space-x-4">
      <div className={cn("p-3 rounded-full", bgColor)}>
        <Icon className={cn("h-6 w-6", color)} />
      </div>
      <div>
        <p className="text-sm font-medium text-text-muted">{title}</p>
        <p className="text-2xl font-bold text-text-primary">{value}</p>
      </div>
    </div>
  );
}
