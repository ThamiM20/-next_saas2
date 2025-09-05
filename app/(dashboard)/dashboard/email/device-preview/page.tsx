'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Smartphone, Copy, Check, Upload, Mail } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { EmailUploader } from "@/components/email/EmailUploader";
import { EmailPreview } from "@/components/email/EmailPreview";
import { DeviceSelector } from "@/components/email/DeviceSelector";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";

export default function DevicePreviewPage() {
  const [activeTab, setActiveTab] = useState("upload");
  const [selectedDevices, setSelectedDevices] = useState<string[]>([
    'iphone15',
    'samsungS24Ultra',
    'pixel8Pro',
    'ipad',
    'macbookPro16',
    'surfacePro',
    'desktop'
  ]);
  const [emailContent, setEmailContent] = useState<string>('');
  const [isCopied, setIsCopied] = useState(false);
  const [forwardingEmail, setForwardingEmail] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoadingForwarding, setIsLoadingForwarding] = useState(true);
  const [isForwardingEnabled, setIsForwardingEnabled] = useState(false);

  // Fetch forwarding email on component mount
  useEffect(() => {
    const fetchForwardingEmail = async () => {
      try {
        const response = await fetch('/api/email/forwarding');
        if (response.ok) {
          const data = await response.json();
          if (data.email) {
            setForwardingEmail(data.email);
            setIsForwardingEnabled(data.isEnabled);
          }
        }
      } catch (error) {
        console.error('Error fetching forwarding email:', error);
      } finally {
        setIsLoadingForwarding(false);
      }
    };

    fetchForwardingEmail();
  }, []);

  // Handle file processing
  const handleFileProcessed = async (html: string, metadata: any) => {
    try {
      setIsProcessing(true);
      setEmailContent(html);
      
      // If there's an ID, we can redirect to the preview page
      if (metadata?.id) {
        window.location.href = `/dashboard/email/preview/${metadata.id}`;
      }
    } catch (error) {
      console.error('Error processing email:', error);
      toast.error('Failed to process email', {
        description: error instanceof Error ? error.message : 'An unknown error occurred',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle enabling/disabling forwarding
  const toggleForwarding = async () => {
    try {
      setIsProcessing(true);
      const response = await fetch('/api/email/forwarding', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          enable: !isForwardingEnabled,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setIsForwardingEnabled(!isForwardingEnabled);
        if (data.email) {
          setForwardingEmail(data.email);
        }
        toast.success(`Email forwarding ${!isForwardingEnabled ? 'enabled' : 'disabled'}`);
      } else {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update forwarding settings');
      }
    } catch (error) {
      console.error('Error toggling forwarding:', error);
      toast.error('Failed to update forwarding settings', {
        description: error instanceof Error ? error.message : 'An unknown error occurred',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle device selection change
  const handleDeviceChange = (devices: { value: string }[]) => {
    setSelectedDevices(devices.map(device => device.value));
  };

  // Handle copy to clipboard
  const handleCopyEmail = () => {
    if (!forwardingEmail) return;
    
    navigator.clipboard.writeText(forwardingEmail);
    setIsCopied(true);
    toast.success('Email address copied to clipboard');
    
    setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Email Preview</h1>
        <p className="text-muted-foreground">
          Test how your email renders across different devices
        </p>
      </div>

      <Tabs 
        defaultValue="upload" 
        className="w-full space-y-6"
        onValueChange={setActiveTab}
      >
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="upload">
            <Upload className="w-4 h-4 mr-2" />
            Upload Email
          </TabsTrigger>
          <TabsTrigger value="forward">
            <Mail className="w-4 h-4 mr-2" />
            Forwarding Email
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Upload Email</CardTitle>
              <CardDescription>
                Upload an email file to preview how it will look on different devices
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EmailUploader onFileProcessed={handleFileProcessed} />
            </CardContent>
          </Card>

          {emailContent && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Device Preview</CardTitle>
                    <CardDescription>
                      See how your email renders on different devices
                    </CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Smartphone className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Test on:</span>
                    <DeviceSelector 
                      defaultValue={selectedDevices}
                      onSelectionChange={handleDeviceChange}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <EmailPreview 
                  htmlContent={emailContent} 
                  selectedDevices={selectedDevices}
                />
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="forward">
          <Card>
            <CardHeader>
              <CardTitle>Email Forwarding</CardTitle>
              <CardDescription>
                Forward emails to your account to preview them here
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoadingForwarding ? (
                <div className="space-y-4">
                  <div className="h-10 w-64 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-4 w-48 bg-gray-200 rounded animate-pulse"></div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="email-forwarding-toggle">Email Forwarding</Label>
                      <p className="text-sm text-muted-foreground">
                        {isForwardingEnabled 
                          ? 'Forwarding is enabled. Emails will be forwarded to your account.'
                          : 'Enable to generate a forwarding email address.'}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant={isForwardingEnabled ? 'outline' : 'default'}
                      onClick={toggleForwarding}
                      disabled={isProcessing}
                    >
                      {isForwardingEnabled ? 'Disable' : 'Enable'}
                    </Button>
                  </div>

                  {isForwardingEnabled && (
                    <div className="space-y-4 pt-4 border-t">
                      <div className="grid w-full max-w-lg items-center gap-1.5">
                        <Label htmlFor="forwarding-email">Your forwarding address</Label>
                        <div className="flex items-center space-x-2">
                          <div className="relative flex-1">
                            <Input
                              id="forwarding-email"
                              type="email"
                              value={forwardingEmail}
                              readOnly
                              className="font-mono bg-muted"
                            />
                            <Button
                              variant="ghost"
                              size="icon"
                              className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                              onClick={handleCopyEmail}
                              disabled={!forwardingEmail || isCopied}
                            >
                              {isCopied ? (
                                <Check className="h-4 w-4 text-green-500" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Send emails to this address to preview them here
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
