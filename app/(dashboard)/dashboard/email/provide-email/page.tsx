'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mail, Copy, Check, Upload, AlertCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { EmailUploader } from "@/components/email/EmailUploader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSession } from "next-auth/react";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";

export default function ProvideEmailPage() {
  const { data: session, status } = useSession();
  const [activeTab, setActiveTab] = useState("upload");
  const [isCopied, setIsCopied] = useState(false);
  const [forwardingEmail, setForwardingEmail] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const [emailInput, setEmailInput] = useState("");

  // Check user's subscription status and get forwarding email
  useEffect(() => {
    if (status === 'loading') return;

    const initializeEmailForwarding = async () => {
      setIsLoading(true);
      try {
        // Get existing forwarding email
        const emailResponse = await fetch('/api/email/forwarding');
        if (emailResponse.ok) {
          const data = await emailResponse.json();
          if (data?.email) {
            setForwardingEmail(data.email);
            setEmailInput(data.email);
          }
        }
      } catch (error) {
        console.error('Error initializing email forwarding:', error);
        toast.error('Failed to load email settings');
      } finally {
        setIsLoading(false);
      }
    };

    initializeEmailForwarding();
  }, [status]);

  const handleCopyEmail = () => {
    if (!forwardingEmail) return;
    navigator.clipboard.writeText(forwardingEmail);
    setIsCopied(true);
    toast.success('Email address copied to clipboard');
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput) return;

    try {
      const response = await fetch('/api/email/forwarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput })
      });

      if (!response.ok) {
        throw new Error('Failed to update email');
      }

      const data = await response.json();
      setForwardingEmail(data.email);
      toast.success('Email forwarding updated successfully');
    } catch (error) {
      console.error('Error updating email:', error);
      toast.error('Failed to update email forwarding');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col space-y-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-40 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }



  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-2">
        <h2 className="text-2xl font-bold tracking-tight">Provide Email</h2>
        <p className="text-muted-foreground">
          Manage how you receive and preview your forwarded emails
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="upload">Upload Email</TabsTrigger>
          <TabsTrigger value="provide">Provide Email</TabsTrigger>
        </TabsList>

        <TabsContent value="upload">
          <Card>
            <CardHeader>
              <CardTitle>Upload Email</CardTitle>
              <CardDescription>
                Upload an email file to preview how it will look
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EmailUploader 
                onFileProcessed={(content, type) => {
                  // Handle the processed email file
                  console.log('File processed:', { content, type });
                }} 
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="provide">
          <Card>
            <CardHeader>
              <CardTitle>Forwarding Email</CardTitle>
              <CardDescription>
                Set up where you want to receive forwarded emails
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div className="grid w-full max-w-lg items-center gap-1.5">
                  <Label htmlFor="email">Forwarding Email</Label>
                  <div className="flex space-x-2">
                    <Input 
                      type="email" 
                      id="email" 
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="your-email@example.com"
                      required
                    />
                    <Button type="submit">Save</Button>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Emails will be forwarded to this address
                  </p>
                </div>
              </form>

              {forwardingEmail && (
                <div className="mt-6">
                  <Label>Your Forwarding Address</Label>
                  <div className="flex items-center mt-2">
                    <div className="relative flex-1">
                      <Input
                        type="text"
                        value={forwardingEmail}
                        readOnly
                        className="font-mono"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                        onClick={handleCopyEmail}
                        type="button"
                      >
                        {isCopied ? (
                          <Check className="h-4 w-4 text-green-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
