'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Smartphone, Tablet, Laptop, Monitor } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DeviceFrameProps {
  device: {
    id: string;
    name: string;
    width: number;
    height: number;
    icon: React.ComponentType<{ className?: string }>;
    frameClass: string;
    scale?: number;
  };
  children: React.ReactNode;
}

const DeviceFrame = ({ device, children }: DeviceFrameProps) => {
  const Icon = device.icon;
  const scale = device.scale || 0.7;
  
  return (
    <div className="flex flex-col items-center space-y-2">
      <div className="flex items-center space-x-2 text-sm font-medium">
        <Icon className="h-4 w-4" />
        <span>{device.name}</span>
      </div>
      <div 
        className={cn(
          'overflow-hidden bg-white dark:bg-gray-900 shadow-lg',
          device.frameClass
        )}
        style={{
          width: `${device.width * scale}px`,
          height: `${device.height * scale}px`,
          transform: 'translateZ(0)'
        }}
      >
        <div className="w-full h-full overflow-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

const devicePresets = [
  {
    id: 'iphone15',
    name: 'iPhone 15',
    width: 390,
    height: 844,
    icon: Smartphone,
    frameClass: 'rounded-3xl border-8 border-gray-900 p-1',
    scale: 0.7
  },
  {
    id: 'samsungS24Ultra',
    name: 'Samsung S24 Ultra',
    width: 412,
    height: 915,
    icon: Smartphone,
    frameClass: 'rounded-4xl border-4 border-gray-800 p-0.5',
    scale: 0.6
  },
  {
    id: 'pixel8Pro',
    name: 'Google Pixel 8 Pro',
    width: 412,
    height: 892,
    icon: Smartphone,
    frameClass: 'rounded-3xl border-4 border-gray-800 p-1',
    scale: 0.6
  },
  {
    id: 'ipad',
    name: 'iPad Pro',
    width: 1024,
    height: 1366,
    icon: Tablet,
    frameClass: 'rounded-2xl border-8 border-gray-900 p-2',
    scale: 0.4
  },
  {
    id: 'macbookPro16',
    name: 'MacBook Pro 16"',
    width: 1728,
    height: 1117,
    icon: Laptop,
    frameClass: 'rounded-xl border-8 border-gray-800 p-2',
    scale: 0.4
  },
  {
    id: 'surfacePro',
    name: 'Microsoft Surface Pro',
    width: 1440,
    height: 960,
    icon: Tablet,
    frameClass: 'rounded-lg border-4 border-gray-800 p-2',
    scale: 0.4
  },
  {
    id: 'desktop',
    name: 'Desktop',
    width: 1920,
    height: 1080,
    icon: Monitor,
    frameClass: 'rounded-lg border-8 border-gray-800 p-2',
    scale: 0.4
  },
];

interface EmailPreviewProps {
  htmlContent: string;
  selectedDevices?: string[];
  className?: string;
}

export function EmailPreview({ 
  htmlContent, 
  selectedDevices = ['iphone15', 'ipad', 'desktop'],
  className 
}: EmailPreviewProps) {
  const [isClient, setIsClient] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
  }, []);

  const devicesToShow = devicePresets.filter(device => 
    selectedDevices.includes(device.id)
  );

  if (!isClient) {
    return null;
  }

  return (
    <div className={cn('grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8', className)}>
      {devicesToShow.map((device) => (
        <DeviceFrame key={device.id} device={device}>
          <div 
            className="w-full h-full" 
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />
        </DeviceFrame>
      ))}
    </div>
  );
}
