'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Loader2, Upload, Mail, AlertCircle, Zap, Inbox, Filter } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { DataTable } from '../components/data-table';
import { columns } from '../components/columns';
import type { Email } from '../components/columns';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Status filter options
const statusOptions = [
  { label: 'All', value: 'all' },
  { label: 'Completed', value: 'forwarded' },
  { label: 'Processing', value: 'received' },
  { label: 'Failed', value: 'failed' },
];

type EmailWithStringDate = Omit<Email, 'dateProcessed'> & {
  id: string;
  title: string;
  from?: string;
  to?: string[];
  dateProcessed: string;
  status: 'forwarded' | 'received' | 'failed';
};

export default function EmailDashboard() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [emails, setEmails] = useState<EmailWithStringDate[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch emails when component mounts or filters change
  useEffect(() => {
    fetchEmails();
  }, [statusFilter, searchQuery]);

  const fetchEmails = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (searchQuery) params.append('search', searchQuery);
      
      const url = `/api/emails?${params.toString()}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failed to fetch emails');
      }
      
      const data = await response.json();
      setEmails(Array.isArray(data) ? data : data.data || []);
    } catch (error) {
      console.error('Error fetching emails:', error);
      toast.error('Failed to load emails');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, searchQuery]);

  // Handle file upload
  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/emails/upload', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to upload email');
      }
      
      toast.success('Email uploaded and is being processed');
      await fetchEmails(); // Refresh the email list
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to upload email');
    }
    
    // Reset the file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [fetchEmails]);

  // Handle delete email
  const handleDelete = useCallback(async (id: string) => {
    if (window.confirm('Are you sure you want to delete this email? This action cannot be undone.')) {
      try {
        const response = await fetch('/api/emails', {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ id })
        });
        
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to delete email');
        }
        
        // Refresh the email list
        await fetchEmails();
        toast.success('Email deleted successfully');
      } catch (error) {
        console.error('Delete error:', error);
        toast.error(error instanceof Error ? error.message : 'Failed to delete email');
      }
    }
  }, [fetchEmails]);

  // Listen for delete events from the data table
  useEffect(() => {
    const handleDeleteEmail = (event: Event) => {
      const customEvent = event as CustomEvent<{ id: string }>;
      handleDelete(customEvent.detail.id);
    };

    window.addEventListener('deleteEmail', handleDeleteEmail as EventListener);
    return () => {
      window.removeEventListener('deleteEmail', handleDeleteEmail as EventListener);
    };
  }, [handleDelete]);

  // Set up file input
  useEffect(() => {
    const input = fileInputRef.current;
    if (!input) return;
    
    input.type = 'file';
    input.accept = '.html,.htm,.eml';
    input.style.display = 'none';

    const handleInputChange = (e: Event) => {
      handleFileUpload(e as unknown as React.ChangeEvent<HTMLInputElement>);
    };

    input.addEventListener('change', handleInputChange);
    document.body.appendChild(input);

    return () => {
      input.removeEventListener('change', handleInputChange);
      if (document.body.contains(input)) {
        document.body.removeChild(input);
      }
    };
  }, [handleFileUpload]);

  // Load emails when component mounts or status filter changes
  useEffect(() => {
    fetchEmails();
  }, [fetchEmails]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Email Dashboard</h1>
          <p className="text-muted-foreground">Manage your forwarded emails in one place</p>
        </div>
        <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2">
          <Button variant="outline" className="w-full sm:w-auto" onClick={() => router.push('/dashboard/email/test')}>
            <Zap className="mr-2 h-4 w-4" />
            Test Email
          </Button>
          <Button onClick={() => fileInputRef.current?.click()} className="w-full sm:w-auto">
            <Upload className="mr-2 h-4 w-4" />
            Upload Email
          </Button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".eml,.txt"
            className="hidden"
          />
        </div>
      </div>

      <Tabs defaultValue="emails" className="space-y-4">
        <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between">
          <TabsList>
            <TabsTrigger value="emails">
              <Inbox className="mr-2 h-4 w-4" />
              Emails
            </TabsTrigger>
          </TabsList>
          <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2">
            <div className="relative">
              <Input
                placeholder="Search emails..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-64"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <TabsContent value="emails" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col space-y-1.5">
                <CardTitle>Email Inbox</CardTitle>
                <CardDescription>
                  {emails.length > 0
                    ? `Showing ${emails.length} ${emails.length === 1 ? 'email' : 'emails'}`
                    : 'No emails found'}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ) : emails.length > 0 ? (
                <DataTable 
                  columns={columns} 
                  data={emails}
                  searchKey="title"
                  onFilterChange={(columnId: string, value: string) => {
                    if (columnId === 'status') {
                      setStatusFilter(value);
                    }
                  }}
                  filterOptions={[
                    {
                      columnId: 'status',
                      title: 'Status',
                      options: statusOptions
                        .filter(opt => opt.value !== 'all')
                        .map(opt => ({
                          label: opt.label,
                          value: opt.value,
                        }))
                    }
                  ]}
                />
              ) : (
                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                  <Mail className="h-12 w-12 text-muted-foreground" />
                  <h3 className="text-lg font-medium">No emails found</h3>
                  <p className="text-sm text-muted-foreground text-center">
                    {searchQuery
                      ? 'No emails match your search. Try a different query.'
                      : 'Upload an email or wait for new emails to arrive.'}
                  </p>
                </div>
              )}
            </CardContent>
            {emails.length > 0 && (
              <CardFooter className="flex items-center justify-between border-t px-6 py-4">
                <div className="text-sm text-muted-foreground">
                  Showing {Math.min(emails.length, 10)} of {emails.length} emails
                </div>
                <div className="space-x-2">
                  <Button variant="outline" size="sm" disabled={isLoading}>
                    Previous
                  </Button>
                  <Button variant="outline" size="sm" disabled={isLoading}>
                    Next
                  </Button>
                </div>
              </CardFooter>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
