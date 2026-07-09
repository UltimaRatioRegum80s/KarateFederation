import { getAdminPassword, openAdminFile, adminHeaders } from "@/lib/admin-auth";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Athlete } from '@shared/schema';
import { Database, User, FileText, Image, CheckCircle, XCircle, Clock, Eye, Filter } from 'lucide-react';

interface AdminAthleteDatabaseProps {
  isAdminMode: boolean;
}

// Password comes from the verified admin session (see lib/admin-auth)
const ADMIN_PASSWORD = () => getAdminPassword() || '';

/**
 * Uploaded athlete photos live behind admin auth (they are PII), so a plain
 * <img src> cannot load them. This helper fetches the file with the admin
 * header and renders it from a blob URL.
 */
function AdminProtectedImage({ storedPath, className }: { storedPath: string; className?: string }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let revoked: string | null = null;
    const clean = storedPath.replace(/^\/+/, "");
    const [, folder, name] = clean.split("/");
    if (!folder || !name) return;
    fetch(`/api/admin/files/${folder}/${name}`, { headers: adminHeaders() })
      .then(res => (res.ok ? res.blob() : null))
      .then(blob => {
        if (blob) {
          revoked = URL.createObjectURL(blob);
          setSrc(revoked);
        }
      })
      .catch(() => {});
    return () => {
      if (revoked) URL.revokeObjectURL(revoked);
    };
  }, [storedPath]);
  if (!src) {
    return (
      <div className={className + " bg-gray-200 flex items-center justify-center"}>
        <User className="w-4 h-4 text-gray-500" />
      </div>
    );
  }
  return <img src={src} alt="" className={className} />;
}


export default function AdminAthleteDatabase({ isAdminMode }: AdminAthleteDatabaseProps) {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedAthlete, setSelectedAthlete] = useState<Athlete | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: allAthletes, isLoading } = useQuery({
    queryKey: ['/api/athletes'],
    queryFn: async (): Promise<Athlete[]> => {
      const response = await fetch('/api/athletes');
      if (!response.ok) throw new Error('Failed to fetch athletes');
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
      queryClient.invalidateQueries({ queryKey: ['/api/athletes'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/athletes/pending'] });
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
      queryClient.invalidateQueries({ queryKey: ['/api/athletes'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/athletes/pending'] });
      setIsDetailDialogOpen(false);
      setSelectedAthlete(null);
      setAdminNotes('');
      toast({ title: 'Athlete Rejected', description: 'Registration has been rejected.' });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to reject athlete registration.', variant: 'destructive' });
    }
  });

  const filteredAthletes = allAthletes?.filter(athlete => {
    if (statusFilter === 'all') return true;
    return athlete.status === statusFilter;
  }) || [];

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-red-500"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      case 'pending':
      default:
        return <Badge className="bg-yellow-500"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
    }
  };

  const getFileIndicator = (url: string | null, label: string) => {
    if (url) {
      return (
        <button
          type="button"
          onClick={() => openAdminFile(url)}
          className="text-blue-600 hover:underline text-xs flex items-center gap-1"
        >
          {label === 'Photo' ? <Image className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
          {label}
        </button>
      );
    }
    return <span className="text-gray-400 text-xs">—</span>;
  };

  const formatDate = (dateStr: string | Date | null) => {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-ZA', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const handleViewDetails = (athlete: Athlete) => {
    setSelectedAthlete(athlete);
    setAdminNotes('');
    setIsDetailDialogOpen(true);
  };

  if (!isAdminMode) return null;

  const pendingCount = allAthletes?.filter(a => a.status === 'pending').length || 0;
  const approvedCount = allAthletes?.filter(a => a.status === 'approved').length || 0;
  const rejectedCount = allAthletes?.filter(a => a.status === 'rejected').length || 0;

  return (
    <Card className="border-blue-500 border-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              Athlete Database
            </CardTitle>
            <CardDescription>View and manage all registered athletes</CardDescription>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex gap-2 text-sm">
              <Badge variant="outline" className="bg-yellow-50">{pendingCount} Pending</Badge>
              <Badge variant="outline" className="bg-green-50">{approvedCount} Approved</Badge>
              <Badge variant="outline" className="bg-red-50">{rejectedCount} Rejected</Badge>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Filter status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Athletes</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8">Loading athletes...</div>
        ) : filteredAthletes.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>DOB</TableHead>
                  <TableHead>Club</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Documents</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAthletes.map((athlete) => (
                  <TableRow key={athlete.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        {athlete.profileImageUrl ? (
                          <AdminProtectedImage
                            storedPath={athlete.profileImageUrl}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                            <User className="w-4 h-4 text-gray-500" />
                          </div>
                        )}
                        <div>
                          <div>{athlete.firstName} {athlete.lastName}</div>
                          <div className="text-xs text-gray-500">{athlete.email}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(athlete.dateOfBirth)}</TableCell>
                    <TableCell>{athlete.club}</TableCell>
                    <TableCell>{formatDate(athlete.registrationDate)}</TableCell>
                    <TableCell>{getStatusBadge(athlete.status)}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {getFileIndicator(athlete.profileImageUrl, 'Photo')}
                        {getFileIndicator(athlete.birthCertificateUrl, 'Birth Cert')}
                        {getFileIndicator(athlete.passportUrl, 'Passport')}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button size="sm" variant="outline" onClick={() => handleViewDetails(athlete)}>
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            No athletes found matching the selected filter.
          </div>
        )}

        <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Athlete Details</DialogTitle>
              <DialogDescription>Review athlete information and manage registration status</DialogDescription>
            </DialogHeader>

            {selectedAthlete && (
              <div className="space-y-6">
                <div className="flex items-start gap-6">
                  <div className="w-24 h-24 rounded-lg bg-gray-200 flex items-center justify-center overflow-hidden shrink-0">
                    {selectedAthlete.profileImageUrl ? (
                      <AdminProtectedImage
                        storedPath={selectedAthlete.profileImageUrl}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-12 h-12 text-gray-500" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold">{selectedAthlete.firstName} {selectedAthlete.lastName}</h3>
                    {selectedAthlete.legalFullName && (
                      <p className="text-sm text-gray-500">Legal: {selectedAthlete.legalFullName}</p>
                    )}
                    <div className="mt-2">{getStatusBadge(selectedAthlete.status)}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><strong>Email:</strong> {selectedAthlete.email}</div>
                  <div><strong>Phone:</strong> {selectedAthlete.phone}</div>
                  <div><strong>DOB:</strong> {formatDate(selectedAthlete.dateOfBirth)}</div>
                  <div><strong>Gender:</strong> {selectedAthlete.gender}</div>
                  <div><strong>Nationality:</strong> {selectedAthlete.nationality}</div>
                  <div><strong>Region:</strong> {selectedAthlete.region}</div>
                  <div><strong>Club:</strong> {selectedAthlete.club}</div>
                  <div><strong>Belt:</strong> {selectedAthlete.belt}</div>
                  <div><strong>Category:</strong> {selectedAthlete.category}</div>
                  <div><strong>Registered:</strong> {formatDate(selectedAthlete.registrationDate)}</div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div><strong>Emergency Contact:</strong> {selectedAthlete.emergencyContact}</div>
                  <div><strong>Emergency Phone:</strong> {selectedAthlete.emergencyPhone}</div>
                </div>

                {selectedAthlete.medicalConditions && (
                  <div className="text-sm">
                    <strong>Medical Conditions:</strong> {selectedAthlete.medicalConditions}
                  </div>
                )}

                <div className="space-y-2">
                  <strong className="text-sm">Documents:</strong>
                  <div className="flex gap-4">
                    {getFileIndicator(selectedAthlete.profileImageUrl, 'Profile Photo')}
                    {getFileIndicator(selectedAthlete.birthCertificateUrl, 'Birth Certificate')}
                    {getFileIndicator(selectedAthlete.passportUrl, 'Passport')}
                    {!selectedAthlete.profileImageUrl && !selectedAthlete.birthCertificateUrl && !selectedAthlete.passportUrl && (
                      <span className="text-gray-500 text-sm">No documents uploaded</span>
                    )}
                  </div>
                </div>

                {selectedAthlete.adminNotes && (
                  <div className="text-sm bg-gray-50 p-3 rounded">
                    <strong>Admin Notes:</strong> {selectedAthlete.adminNotes}
                  </div>
                )}

                {selectedAthlete.status === 'pending' && (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Add Admin Notes (optional):</label>
                      <Textarea
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                        placeholder="Add notes about this registration decision..."
                        className="min-h-[80px]"
                      />
                    </div>

                    <div className="flex gap-4 justify-end">
                      <Button variant="outline" onClick={() => setIsDetailDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => rejectMutation.mutate({ id: selectedAthlete.id, notes: adminNotes })}
                        disabled={rejectMutation.isPending}
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        {rejectMutation.isPending ? 'Rejecting...' : 'Reject'}
                      </Button>
                      <Button
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => approveMutation.mutate({ id: selectedAthlete.id, notes: adminNotes })}
                        disabled={approveMutation.isPending}
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        {approveMutation.isPending ? 'Approving...' : 'Approve'}
                      </Button>
                    </div>
                  </>
                )}

                {selectedAthlete.status !== 'pending' && (
                  <div className="flex justify-end">
                    <Button variant="outline" onClick={() => setIsDetailDialogOpen(false)}>
                      Close
                    </Button>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
