'use client';

import React from 'react';
import { FileText, Trash2, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface Material {
  id: string;
  filename: string;
  file_type: string;
  status: string;
  created_at: string;
}

interface MaterialCardProps {
  material: Material;
  onDelete?: (id: string) => void;
  onStudy?: (id: string) => void;
}

export const MaterialCard: React.FC<MaterialCardProps> = ({ material, onDelete, onStudy }) => {
  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="bg-surface border rounded-lg p-6 hover:shadow-md transition-shadow flex flex-col h-full">
      <div className="flex items-start justify-between mb-4">
        <div className="p-3 bg-primary/10 rounded-lg">
          <FileText className="h-6 w-6 text-primary" />
        </div>
        <button
          onClick={() => onDelete?.(material.id)}
          className="text-text-muted hover:text-error transition-colors p-1"
          title="Delete material"
        >
          <Trash2 className="h-5 w-5" />
        </button>
      </div>
      
      <div className="flex-1">
        <h3 className="font-bold text-text-primary truncate mb-1" title={material.filename}>
          {material.filename}
        </h3>
        <div className="flex items-center text-xs text-text-muted space-x-3">
          <div className="flex items-center">
            <Calendar className="h-3 w-3 mr-1" />
            {formatDate(material.created_at)}
          </div>
          <div className="flex items-center capitalize">
            <div className={cn(
              "h-2 w-2 rounded-full mr-2",
              material.status === 'ready' ? "bg-secondary" : "bg-accent"
            )} />
            {material.status}
          </div>
        </div>
      </div>

      <div className="mt-6">
        <Button
          variant="secondary"
          className="w-full h-9 text-xs"
          onClick={() => onStudy?.(material.id)}
          disabled={material.status !== 'ready'}
        >
          Study Now
        </Button>
      </div>
    </div>
  );
};
