import { getAdminPassword, openAdminFile } from "@/lib/admin-auth";
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Athlete } from '@shared/schema';
import { UserCheck, UserX, FileText, User, Mail, Phone, Calendar, MapPin, Award, Eye, Clock, CheckCircle, XCircle } from 'lucide-react';

interface AdminAthletesProps {
  isAdminMode: boolean;
}

export default function AdminAthletes({ isAdminMode }: AdminAthletesProps) {
  const [selectedAthlete, setSelectedAthlete] = useState<Athlete | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Password comes from the verified admin session (see lib/admin-auth)
const ADMIN_PASSWORD = () => getAdminPassword() || '';

  const { data: pendingAthletes, isLoading } = useQuery({
    queryKey: ['/api/admin/athletes/pending'],
    queryFn: async (): Promise<Athlete[]> => {
      const response = await fetch('/api/admin/athletes/pending', {
        headers: { 'X-Admin-Password': ADMIN_PASSWORD() }
      });
      if (!response.ok) throw new Error('Failed to fetch pending athletes');
      return response.json();
    },
    enabled: isAdminMode
  });

  const approveMutation = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes?: string }) => {
      const response = await fetch(`/api/admin/athletes/${id}/approve`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-Admin-Password': ADMIN_PASSWORD()
        },
        body: JSON.stringify({ adminNotes: notes })
      });
      if (!response.ok) throw new Error('Failed to approve athlete');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/athletes/pending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/athletes'] });
      setIsDetailDialogOpen(false);
      setSelectedAthlete(null);
      setAdminNotes('');
      toast({ title: 'Athlete Approved', description: 'Registration has been approved successfully.' });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to approve athlete registration.', variant: 'destructive' });
    }
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes?: string }) => {
      const response = await fetch(`/api/admin/athletes/${id}/reject`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-Admin-Password': ADMIN_PASSWORD()
        },
        body: JSON.stringify({ adminNotes: notes })
      });
      if (!response.ok) throw new Error('Failed to reject athlete');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/athletes/pending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/athletes'] });
      setIsDetailDialogOpen(false);
      setSelectedAthlete(null);
      setAdminNotes('');
      toast({ title: 'Athlete Rejected', description: 'Registration has been rejected.' });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to reject athlete registration.', variant: 'destructive' });
    }
  });

  const handleViewDetails = (athlete: Athlete) => {
    setSelectedAthlete(athlete);
    setAdminNotes('');
    setIsDetailDialogOpen(true);
  };

  const handleApprove = () => {
    if (selectedAthlete) {
      approveMutation.mutate({ id: selectedAthlete.id, notes: adminNotes });
    }
  };

  const handleReject = () => {
    if (selectedAthlete) {
      rejectMutation.mutate({ id: selectedAthlete.id, notes: adminNotes });
    }
  };

  if (!isAdminMode) return null;

  return (
    <Card className="border-yellow-500 border-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserCheck className="w-5 h-5" />
          Pending Athlete Registrations
        </CardTitle>
        <CardDescription>Review and approve new athlete registrations</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-4">Loading pending registrations...</div>
        ) : pendingAthletes && pendingAthletes.length > 0 ? (
          <div className="space-y-4">
            {pendingAthletes.map((athlete) => (
              <div
                key={athlete.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                    {athlete.profileImageUrl ? (
                      <img 
                        src={`/${athlete.profileImageUrl}`} 
                        alt={`${athlete.firstName} ${athlete.lastName}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-6 h-6 text-gray-500" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{athlete.firstName} {athlete.lastName}</p>
                    <p className="text-sm text-gray-500">{athlete.email}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline">{athlete.club}</Badge>
                      <Badge variant="secondary">{athlete.belt}</Badge>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-yellow-500">
                    <Clock className="w-3 h-3 mr-1" />
                    Pending
                  </Badge>
                  <Button size="sm" variant="outline" onClick={() => handleViewDetails(athlete)}>
                    <Eye className="w-4 h-4 mr-1" />
                    Review
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-500" />
            <p>No pending registrations to review</p>
          </div>
        )}

        <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Review Athlete Registration</DialogTitle>
              <DialogDescription>Review the athlete's details and approve or reject the registration</DialogDescription>
            </DialogHeader>

            {selectedAthlete && (
              <div className="space-y-6">
                <div className="flex items-start gap-6">
                  <div className="w-24 h-24 rounded-lg bg-gray-200 flex items-center justify-center overflow-hidden shrink-0">
                    {selectedAthlete.profileImageUrl ? (
                      <img 
                        src={`/${selectedAthlete.profileImageUrl}`} 
                        alt={`${selectedAthlete.firstName} ${selectedAthlete.lastName}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-12 h-12 text-gray-500" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold">{selectedAthlete.firstName} {selectedAthlete.lastName}</h3>
                    {selectedAthlete.legalFullName && (
                      <p className="text-sm text-gray-500">Legal Name: {selectedAthlete.legalFullName}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <span>{selectedAthlete.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span>{selectedAthlete.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span>{selectedAthlete.dateOfBirth}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span>{selectedAthlete.region}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-gray-400" />
                    <span>{selectedAthlete.club}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Belt:</span>
                    <Badge>{selectedAthlete.belt}</Badge>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium">Category</h4>
                  <Badge variant="secondary">{selectedAthlete.category}</Badge>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium mb-1">Emergency Contact</h4>
                    <p className="text-sm">{selectedAthlete.emergencyContact}</p>
                    <p className="text-sm text-gray-500">{selectedAthlete.emergencyPhone}</p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-1">Nationality</h4>
                    <p className="text-sm">{selectedAthlete.nationality}</p>
                  </div>
                </div>

                {selectedAthlete.medicalConditions && (
                  <div>
                    <h4 className="font-medium mb-1">Medical Conditions</h4>
                    <p className="text-sm text-gray-600">{selectedAthlete.medicalConditions}</p>
                  </div>
                )}

                <div className="space-y-2">
                  <h4 className="font-medium">Uploaded Documents</h4>
                  <div className="flex gap-4">
                    {selectedAthlete.birthCertificateUrl && (
                      <button
                        type="button"
                        onClick={() => openAdminFile(selectedAthlete.birthCertificateUrl!)}
                        className="flex items-center gap-2 text-blue-600 hover:underline"
                      >
                        <FileText className="w-4 h-4" />
                        Birth Certificate
                      </button>
                    )}
                    {selectedAthlete.passportUrl && (
                      <button
                        type="button"
                        onClick={() => openAdminFile(selectedAthlete.passportUrl!)}
                        className="flex items-center gap-2 text-blue-600 hover:underline"
                      >
                        <FileText className="w-4 h-4" />
                        Passport
                      </button>
                    )}
                    {!selectedAthlete.birthCertificateUrl && !selectedAthlete.passportUrl && (
                      <span className="text-gray-500">No documents uploaded</span>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium">Admin Notes (optional)</h4>
                  <Textarea
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Add notes about this registration decision..."
                    className="min-h-[80px]"
                  />
                </div>

                <div className="flex gap-4 justify-end">
                  <Button
                    variant="outline"
                    onClick={() => setIsDetailDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleReject}
                    disabled={rejectMutation.isPending}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    {rejectMutation.isPending ? 'Rejecting...' : 'Reject'}
                  </Button>
                  <Button
                    className="bg-green-600 hover:bg-green-700"
                    onClick={handleApprove}
                    disabled={approveMutation.isPending}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    {approveMutation.isPending ? 'Approving...' : 'Approve'}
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
