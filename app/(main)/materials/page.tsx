'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UploadZone } from '@/components/features/UploadZone';
import { MaterialCard } from '@/components/features/MaterialCard';
import { Button } from '@/components/ui/Button';
import { Plus, LayoutGrid } from 'lucide-react';

export default function MaterialsPage() {
  const [materials, setMaterials] = useState<any[]>([]);
  const [limits, setLimits] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const router = useRouter();

  const fetchMaterials = async () => {
    setIsLoading(true);
    try {
      const [materialsRes, limitsRes] = await Promise.all([
        fetch('/api/materials'),
        fetch('/api/user/limit-check')
      ]);

      if (materialsRes.ok) {
        const data = await materialsRes.json();
        setMaterials(data);
      }

      if (limitsRes.ok) {
        const data = await limitsRes.json();
        setLimits(data);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this material?')) return;

    try {
      const res = await fetch(`/api/materials/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setMaterials(materials.filter(m => m.id !== id));
      }
    } catch (error) {
      console.error('Failed to delete material:', error);
    }
  };

  const handleStudy = (id: string) => {
    router.push(`/study/${id}`);
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">My Materials</h1>
          <p className="text-text-muted mt-1">Upload and manage your study documents.</p>
        </div>
        <Button onClick={() => setShowUpload(!showUpload)}>
          <Plus className="h-4 w-4 mr-2" />
          {showUpload ? 'Close' : 'Upload New'}
        </Button>
      </div>

      {limits && limits.tier === 'free' && limits.limits.uploads.remaining <= 1 && (
        <div className="bg-accent/10 border border-accent/20 rounded-lg p-4 flex items-center justify-between">
          <div className="text-sm text-text-primary">
            <span className="font-bold text-accent">Heads up!</span> You have {limits.limits.uploads.remaining} upload{limits.limits.uploads.remaining !== 1 ? 's' : ''} left this month. 
            Upgrade to Premium for unlimited uploads.
          </div>
          <Button variant="secondary" onClick={() => router.push('/premium')} className="h-8 py-0 px-3 text-xs">
            Upgrade Now
          </Button>
        </div>
      )}

      {showUpload && (
        <div className="animate-in slide-in-from-top-4 fade-in duration-300">
          <UploadZone onUploadSuccess={() => {
            fetchMaterials();
            setTimeout(() => setShowUpload(false), 1500);
          }} />
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 rounded-lg bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : materials.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {materials.map((material) => (
            <MaterialCard
              key={material.id}
              material={material}
              onDelete={handleDelete}
              onStudy={handleStudy}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed rounded-lg bg-surface">
          <div className="p-4 bg-gray-50 rounded-full mb-4">
            <LayoutGrid className="h-12 w-12 text-text-muted" />
          </div>
          <h3 className="text-lg font-medium text-text-primary">No materials yet</h3>
          <p className="text-text-muted max-w-sm mt-2 mb-6">
            Upload your first lecture notes or textbook PDF to start generating study aids.
          </p>
          <Button variant="secondary" onClick={() => setShowUpload(true)}>
            Upload Your First Document
          </Button>
        </div>
      )}
    </div>
  );
}
