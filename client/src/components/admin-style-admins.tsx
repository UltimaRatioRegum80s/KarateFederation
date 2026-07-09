import { getAdminPassword } from "@/lib/admin-auth";
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import type { StyleAdmin } from '@shared/schema';
import { Users, Plus, Trash2, Copy, UserCog, Calendar, Mail, Phone, Key, CheckCircle, XCircle } from 'lucide-react';

interface AdminStyleAdminsProps {
  isAdminMode: boolean;
}

export default function AdminStyleAdmins({ isAdminMode }: AdminStyleAdminsProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newAdminData, setNewAdminData] = useState({
    name: '',
    email: '',
    phone: '',
    styleName: ''
  });
  const [generatedAccessCode, setGeneratedAccessCode] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Password comes from the verified admin session (see lib/admin-auth)
const ADMIN_PASSWORD = () => getAdminPassword() || '';

  const { data: nkfStyles } = useQuery({
    queryKey: ['/api/styles'],
    queryFn: async (): Promise<string[]> => {
      const response = await fetch('/api/styles');
      if (!response.ok) throw new Error('Failed to fetch styles');
      return response.json();
    },
    enabled: isAdminMode
  });

  const { data: styleAdmins, isLoading } = useQuery({
    queryKey: ['/api/admin/style-admins'],
    queryFn: async (): Promise<StyleAdmin[]> => {
      const response = await fetch('/api/admin/style-admins', {
        headers: { 'X-Admin-Password': ADMIN_PASSWORD() }
      });
      if (!response.ok) throw new Error('Failed to fetch style admins');
      return response.json();
    },
    enabled: isAdminMode
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof newAdminData) => {
      const response = await fetch('/api/admin/style-admins', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-Admin-Password': ADMIN_PASSWORD()
        },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to create style admin');
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/style-admins'] });
      setGeneratedAccessCode(data.accessCode);
      toast({ title: 'Style Admin Created', description: `Access code generated: ${data.accessCode}` });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to create style admin.', variant: 'destructive' });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/style-admins/${id}`, {
        method: 'DELETE',
        headers: { 'X-Admin-Password': ADMIN_PASSWORD() }
      });
      if (!response.ok) throw new Error('Failed to delete style admin');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/style-admins'] });
      toast({ title: 'Style Admin Deleted', description: 'Access has been revoked.' });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to delete style admin.', variant: 'destructive' });
    }
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const response = await fetch(`/api/admin/style-admins/${id}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'X-Admin-Password': ADMIN_PASSWORD()
        },
        body: JSON.stringify({ isActive })
      });
      if (!response.ok) throw new Error('Failed to update style admin');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/style-admins'] });
      toast({ title: 'Status Updated', description: 'Style admin status has been updated.' });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to update style admin status.', variant: 'destructive' });
    }
  });

  const handleCreate = () => {
    if (!newAdminData.name || !newAdminData.email || !newAdminData.styleName) {
      toast({ title: 'Missing Fields', description: 'Please fill in all required fields.', variant: 'destructive' });
      return;
    }
    createMutation.mutate(newAdminData);
  };

  const handleCloseCreateDialog = () => {
    setIsCreateDialogOpen(false);
    setNewAdminData({ name: '', email: '', phone: '', styleName: '' });
    setGeneratedAccessCode(null);
  };

  const copyAccessCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({ title: 'Copied', description: 'Access code copied to clipboard.' });
  };

  const getAdminCountByStyle = (styleName: string) => {
    return styleAdmins?.filter(a => a.styleName === styleName).length || 0;
  };

  if (!isAdminMode) return null;

  return (
    <Card className="border-purple-500 border-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserCog className="w-5 h-5" />
          Style Administrators
        </CardTitle>
        <CardDescription>Manage administrators for NKF affiliate organizations</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between items-center mb-4">
          <p className="text-sm text-gray-600">
            {styleAdmins?.length || 0} style admin(s) provisioned
          </p>
          <Button onClick={() => setIsCreateDialogOpen(true)} size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Add Style Admin
          </Button>
        </div>

        {isLoading ? (
          <div className="text-center py-4">Loading style admins...</div>
        ) : styleAdmins && styleAdmins.length > 0 ? (
          <div className="space-y-3">
            {styleAdmins.map((admin) => (
              <div
                key={admin.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{admin.name}</p>
                    <Badge variant={admin.isActive ? "default" : "secondary"}>
                      {admin.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-500">{admin.email}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                    <Badge variant="outline">{admin.styleName}</Badge>
                    <span className="flex items-center gap-1">
                      <Key className="w-3 h-3" />
                      {admin.accessCode}
                    </span>
                    {admin.lastLoginAt && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Last login: {new Date(admin.lastLoginAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyAccessCode(admin.accessCode)}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleActiveMutation.mutate({ id: admin.id, isActive: !admin.isActive })}
                  >
                    {admin.isActive ? <XCircle className="w-4 h-4 text-red-500" /> : <CheckCircle className="w-4 h-4 text-green-500" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (confirm('Are you sure you want to delete this style admin?')) {
                        deleteMutation.mutate(admin.id);
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No style administrators provisioned yet</p>
            <p className="text-sm">Click "Add Style Admin" to create one</p>
          </div>
        )}

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create Style Administrator</DialogTitle>
              <DialogDescription>
                Provision a new administrator for an NKF affiliate organization. An access code will be generated automatically.
              </DialogDescription>
            </DialogHeader>

            {generatedAccessCode ? (
              <div className="py-4 text-center">
                <div className="mb-4">
                  <CheckCircle className="w-12 h-12 mx-auto text-green-500 mb-2" />
                  <p className="font-medium">Style Admin Created Successfully!</p>
                </div>
                <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg mb-4">
                  <p className="text-sm text-gray-500 mb-2">Access Code:</p>
                  <p className="text-2xl font-mono font-bold">{generatedAccessCode}</p>
                </div>
                <Button onClick={() => copyAccessCode(generatedAccessCode)} variant="outline" className="mb-2">
                  <Copy className="w-4 h-4 mr-2" />
                  Copy Access Code
                </Button>
                <p className="text-xs text-gray-500 mt-4">
                  Share this access code with the style admin. They will use it to log in and manage tournament registrations for their organization.
                </p>
              </div>
            ) : (
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={newAdminData.name}
                    onChange={(e) => setNewAdminData({ ...newAdminData, name: e.target.value })}
                    placeholder="Enter full name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newAdminData.email}
                    onChange={(e) => setNewAdminData({ ...newAdminData, email: e.target.value })}
                    placeholder="Enter email address"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone (Optional)</Label>
                  <Input
                    id="phone"
                    value={newAdminData.phone}
                    onChange={(e) => setNewAdminData({ ...newAdminData, phone: e.target.value })}
                    placeholder="Enter phone number"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="style">Karate Style *</Label>
                  <Select value={newAdminData.styleName} onValueChange={(value) => setNewAdminData({ ...newAdminData, styleName: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select karate style" />
                    </SelectTrigger>
                    <SelectContent>
                      {(nkfStyles || []).map((style) => {
                        const count = getAdminCountByStyle(style);
                        return (
                          <SelectItem 
                            key={style} 
                            value={style}
                            disabled={count >= 3}
                          >
                            {style} {count > 0 && `(${count}/3 admins)`}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500">Maximum 3 admins per style</p>
                </div>
              </div>
            )}

            <DialogFooter>
              {generatedAccessCode ? (
                <Button onClick={handleCloseCreateDialog}>Done</Button>
              ) : (
                <>
                  <Button variant="outline" onClick={handleCloseCreateDialog}>Cancel</Button>
                  <Button onClick={handleCreate} disabled={createMutation.isPending}>
                    {createMutation.isPending ? 'Creating...' : 'Create & Generate Code'}
                  </Button>
                </>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
