import { getAdminPassword } from "@/lib/admin-auth";
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { ContactSubmission } from '@shared/schema';
import { Mail, MailOpen, Clock, User, MessageSquare, Eye } from 'lucide-react';

interface AdminContactInboxProps {
  isAdminMode: boolean;
}

// Password comes from the verified admin session (see lib/admin-auth)
const ADMIN_PASSWORD = () => getAdminPassword() || '';

export default function AdminContactInbox({ isAdminMode }: AdminContactInboxProps) {
  const [selectedMessage, setSelectedMessage] = useState<ContactSubmission | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: submissions, isLoading } = useQuery({
    queryKey: ['/api/admin/contact-submissions'],
    queryFn: async (): Promise<ContactSubmission[]> => {
      const response = await fetch('/api/admin/contact-submissions', {
        headers: { 'X-Admin-Password': ADMIN_PASSWORD() }
      });
      if (!response.ok) throw new Error('Failed to fetch contact submissions');
      return response.json();
    },
    enabled: isAdminMode
  });

  const markReadMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/contact-submissions/${id}/read`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-Admin-Password': ADMIN_PASSWORD()
        }
      });
      if (!response.ok) throw new Error('Failed to mark as read');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/contact-submissions'] });
    }
  });

  const openMessage = (message: ContactSubmission) => {
    setSelectedMessage(message);
    setIsDetailDialogOpen(true);
    if (!message.isRead) {
      markReadMutation.mutate(message.id);
    }
  };

  const formatDate = (dateStr: string | Date | null) => {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const unreadCount = submissions?.filter(s => !s.isRead).length || 0;

  if (!isAdminMode) {
    return null;
  }

  return (
    <Card className="bg-white shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="w-5 h-5" />
          Contact Inbox
          {unreadCount > 0 && (
            <Badge className="bg-red-500 ml-2">{unreadCount} new</Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8 text-gray-500">Loading messages...</div>
        ) : !submissions?.length ? (
          <div className="text-center py-8 text-gray-500">
            <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No messages yet</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {submissions.map((message) => (
              <div
                key={message.id}
                onClick={() => openMessage(message)}
                className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                  message.isRead 
                    ? 'bg-gray-50 hover:bg-gray-100 border-gray-200' 
                    : 'bg-blue-50 hover:bg-blue-100 border-blue-200'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    {message.isRead ? (
                      <MailOpen className="w-4 h-4 text-gray-400" />
                    ) : (
                      <Mail className="w-4 h-4 text-blue-500" />
                    )}
                    <span className={`font-medium ${!message.isRead ? 'text-blue-900' : 'text-gray-700'}`}>
                      {message.senderName}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDate(message.createdAt)}
                  </span>
                </div>
                <div className="mt-1 text-sm text-gray-600">{message.senderEmail}</div>
                {message.subject && (
                  <div className="mt-1 text-sm font-medium text-gray-800">{message.subject}</div>
                )}
                <div className="mt-2 text-sm text-gray-600 truncate">{message.message}</div>
              </div>
            ))}
          </div>
        )}

        <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Message Details
              </DialogTitle>
            </DialogHeader>
            {selectedMessage && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-500 uppercase">From</label>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-gray-400" />
                      <span className="font-medium">{selectedMessage.senderName}</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 uppercase">Email</label>
                    <div>
                      <a 
                        href={`mailto:${selectedMessage.senderEmail}`}
                        className="text-blue-600 hover:underline"
                      >
                        {selectedMessage.senderEmail}
                      </a>
                    </div>
                  </div>
                </div>
                {selectedMessage.subject && (
                  <div>
                    <label className="text-xs text-gray-500 uppercase">Subject</label>
                    <div className="font-medium">{selectedMessage.subject}</div>
                  </div>
                )}
                <div>
                  <label className="text-xs text-gray-500 uppercase">Received</label>
                  <div className="text-sm">{formatDate(selectedMessage.createdAt)}</div>
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase">Message</label>
                  <div className="mt-1 p-3 bg-gray-50 rounded-lg text-sm whitespace-pre-wrap">
                    {selectedMessage.message}
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setIsDetailDialogOpen(false)}
                  >
                    Close
                  </Button>
                  <Button
                    onClick={() => {
                      window.location.href = `mailto:${selectedMessage.senderEmail}?subject=Re: ${selectedMessage.subject || 'Your inquiry'}`;
                    }}
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    Reply via Email
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
