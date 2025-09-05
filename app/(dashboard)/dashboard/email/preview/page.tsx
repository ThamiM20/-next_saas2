'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, Check, Smartphone, Tablet, Laptop, Monitor } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { EmailUploader } from "@/components/email/EmailUploader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function EmailPreviewPage() {
  const [activeTab, setActiveTab] = useState("upload");
  const [isCopied, setIsCopied] = useState(false);
  const [forwardingEmail, setForwardingEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  // Device presets with dimensions and icons
  const devicePresets = {
    iphone: {
      name: 'iPhone 13',
      width: 390,
      height: 844,
      icon: Smartphone,
      type: 'mobile'
    },
    ipad: {
      name: 'iPad Air',
      width: 820,
      height: 1180,
      icon: Tablet,
      type: 'tablet'
    },
    desktop: {
      name: 'Desktop',
      width: 1440,
      height: 900,
      icon: Monitor,
      type: 'desktop'
    }
  };

  const [selectedDevices, setSelectedDevices] = useState<string[]>(['iphone', 'ipad', 'desktop']);
  const [fileContent, setFileContent] = useState<string>('');
  const [fileType, setFileType] = useState<string>('');

  // Toggle device selection
  const toggleDevice = (device: string) => {
    setSelectedDevices(prev => {
      if (prev.includes(device)) {
        if (prev.length <= 1) return prev;
        return prev.filter(d => d !== device);
      }
      return [...prev, device];
    });
  };

  // Handle file processing
  const handleFileProcessed = (content: string, type: string) => {
    setFileContent(content);
    setFileType(type);
  };

  // Parse email headers from content
  const parseEmailHeaders = (content: string) => {
    const headers: Record<string, string> = {};
    const headerEnd = content.indexOf('\n\n');
    
    if (headerEnd === -1) return { headers: {}, body: content };
    
    const headerText = content.substring(0, headerEnd);
    const body = content.substring(headerEnd + 2);
    
    headerText.split('\n').forEach(line => {
      const separator = line.indexOf(':');
      if (separator > 0) {
        const key = line.substring(0, separator).trim();
        const value = line.substring(separator + 1).trim();
        if (key) headers[key] = value;
      }
    });
    
    return { headers, body };
  };

  // Render content based on file type
  const renderContent = () => {
    if (!fileContent) {
      return (
        <div className="flex items-center justify-center h-full text-muted-foreground">
          Upload a file to preview
        </div>
      );
    }

    try {
      switch (fileType) {
        case 'text/plain':
          return (
            <div className="p-4">
              <pre className="whitespace-pre-wrap font-mono text-sm">
                {fileContent}
              </pre>
            </div>
          );
          
        case 'text/html':
          return (
            <div 
              className="w-full h-full"
              dangerouslySetInnerHTML={{ __html: fileContent }}
            />
          );
          
        case 'message/rfc822': // .eml
        case 'application/vnd.ms-outlook': // .msg
          const { headers, body } = parseEmailHeaders(fileContent);
          return (
            <div className="h-full flex flex-col">
              <div className="border-b p-4">
                <h3 className="text-lg font-medium">{headers.Subject || 'No Subject'}</h3>
                <div className="text-sm text-muted-foreground mt-2 space-y-1">
                  <p><span className="font-medium">From:</span> {headers.From || 'Unknown'}</p>
                  <p><span className="font-medium">To:</span> {headers.To || 'Unknown'}</p>
                  {headers.Date && <p><span className="font-medium">Date:</span> {headers.Date}</p>}
                </div>
              </div>
              <div className="flex-1 overflow-auto p-4">
                {body.trim().startsWith('<!DOCTYPE') || body.includes('<html') ? (
                  <div dangerouslySetInnerHTML={{ __html: body }} />
                ) : (
                  <pre className="whitespace-pre-wrap font-sans">{body}</pre>
                )}
              </div>
            </div>
          );
          
        default:
          return (
            <div className="p-4">
              <p className="text-muted-foreground">
                Preview not available for this file type.
              </p>
            </div>
          );
      }
    } catch (error) {
      console.error('Error rendering content:', error);
      return (
        <div className="p-4">
          <p className="text-destructive">
            Error rendering preview. The file might be corrupted or in an unsupported format.
          </p>
        </div>
      );
    }
  };

  const handleCopyEmail = () => {
    if (!forwardingEmail) return;
    navigator.clipboard.writeText(forwardingEmail);
    setIsCopied(true);
    toast.success('Email address copied to clipboard');
    setTimeout(() => setIsCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-2">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Email Preview</h2>
            <p className="text-muted-foreground">
              Test how your email renders across different devices
            </p>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="upload">Upload Email</TabsTrigger>
            <TabsTrigger value="forward">Forwarding Email</TabsTrigger>
          </TabsList>
          
          {activeTab === 'upload' && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-muted-foreground">Preview on:</span>
              <div className="flex flex-wrap gap-2">
                {Object.entries(devicePresets).map(([key, device]) => {
                  const Icon = device.icon;
                  return (
                    <Button
                      key={key}
                      variant={selectedDevices.includes(key) ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => toggleDevice(key)}
                      className="gap-2"
                    >
                      <Icon className="h-4 w-4" />
                      {device.name}
                    </Button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <TabsContent value="upload" className="space-y-4">
          <div className="mt-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {selectedDevices.map(deviceKey => {
                const device = devicePresets[deviceKey as keyof typeof devicePresets];
                const isMobile = device.type === 'mobile';
                const isTablet = device.type === 'tablet';
                
                return (
                  <Card key={deviceKey} className="overflow-hidden">
                    <CardHeader className="p-4 border-b flex flex-row items-center justify-between">
                      <div className="flex items-center gap-2">
                        <device.icon className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">{device.name}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {device.width}×{device.height}
                      </span>
                    </CardHeader>
                    <CardContent className="p-4 bg-muted/50 flex items-center justify-center">
                      <div 
                        className="bg-background overflow-hidden border rounded-md shadow-sm"
                        style={{
                          width: '100%',
                          maxWidth: isMobile ? '390px' : isTablet ? '820px' : '100%',
                          height: isMobile ? '700px' : isTablet ? '1100px' : '800px',
                          transform: isMobile ? 'scale(0.7)' : isTablet ? 'scale(0.6)' : 'scale(0.8)',
                          transformOrigin: 'top center',
                          borderColor: 'hsl(var(--border))',
                          position: 'relative',
                          overflow: 'auto'
                        }}
                      >
                        {fileContent ? (
                          <div className="w-full h-full">
                            {renderContent()}
                          </div>
                        ) : (
                          <div className="flex items-center justify-center h-full text-muted-foreground">
                            Upload a file to preview
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Upload Email File</CardTitle>
              <CardDescription>
                Upload an email file to preview how it will look on different devices
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EmailUploader onFileProcessed={handleFileProcessed} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="forward">
          <Card>
            <CardHeader>
              <CardTitle>Your Forwarding Email</CardTitle>
              <CardDescription>
                Use this email address to forward messages and see how they'll appear
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid w-full max-w-lg items-center gap-1.5">
                <Label htmlFor="forwarding-email">Email Address</Label>
                <div className="flex items-center space-x-2">
                  <div className="relative flex-1">
                    <Input
                      type="email"
                      id="forwarding-email"
                      value={forwardingEmail}
                      readOnly
                      className="pr-10 font-mono"
                      placeholder="Generating your email..."
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                      onClick={handleCopyEmail}
                      disabled={!forwardingEmail}
                    >
                      {isCopied ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Forward your emails to this address to see how they'll appear
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
