'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Smartphone, Mail, Copy, Check } from 'lucide-react';
import { EmailPreview } from '@/components/email/EmailPreview';
import { DeviceSelector } from '@/components/email/DeviceSelector';
import { toast } from 'sonner';

interface EmailData {
  id: string;
  html: string;
  subject: string;
  from: string;
  to: string;
  date: string;
}

export default function EmailPreviewPage() {
  const { id } = useParams();
  const [email, setEmail] = useState<EmailData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDevices, setSelectedDevices] = useState<string[]>(['iphone15', 'ipad', 'desktop']);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    const fetchEmail = async () => {
      try {
        const response = await fetch(`/api/email/${id}`, {
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error('Failed to fetch email');
        }

        const data = await response.json();
        setEmail(data);
      } catch (err) {
        console.error('Error fetching email:', err);
        setError('Failed to load email preview');
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchEmail();
    }
  }, [id]);

  const handleDeviceChange = (devices: { value: string }[]) => {
    setSelectedDevices(devices.map(device => device.value));
  };

  const handleCopyLink = () => {
    if (!email) return;
    
    const url = `${window.location.origin}/dashboard/email/preview/${id}`;
    navigator.clipboard.writeText(url);
    
    setIsCopied(true);
    toast.success('Link copied to clipboard');
    
    setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-muted rounded w-1/3"></div>
          <div className="h-6 bg-muted rounded w-1/4"></div>
          <div className="h-96 bg-muted rounded-lg"></div>
        </div>
      </div>
    );
  }

  if (error || !email) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle>Error</CardTitle>
            <CardDescription>{error || 'Email not found'}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => window.location.reload()}>Try Again</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Email Preview</h1>
          <p className="text-muted-foreground">
            Preview how your email renders across different devices
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyLink}
            className="flex items-center gap-2"
          >
            {isCopied ? (
              <>
                <Check className="h-4 w-4" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy Shareable Link
              </>
            )}
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="border-b">
          <div className="flex flex-col space-y-1.5">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">{email.subject || 'No Subject'}</CardTitle>
              <div className="flex items-center space-x-2">
                <Smartphone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Test on:</span>
                <DeviceSelector 
                  defaultValue={selectedDevices}
                  onSelectionChange={handleDeviceChange}
                />
              </div>
            </div>
            <div className="text-sm text-muted-foreground">
              <p>From: {email.from}</p>
              <p>To: {email.to}</p>
              <p>Date: {new Date(email.date).toLocaleString()}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="p-6">
            <EmailPreview 
              htmlContent={email.html} 
              selectedDevices={selectedDevices}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
