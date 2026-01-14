import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { AthleteRegistrationForm, athleteRegistrationSchema } from '@shared/schema';
import { UserPlus, Award, Upload, Camera, FileText, Clock, AlertCircle } from 'lucide-react';
import Navigation from '@/components/navigation';

export default function AthleteRegistration() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedBirthCertificate, setSelectedBirthCertificate] = useState<File | null>(null);
  const [selectedPassport, setSelectedPassport] = useState<File | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<AthleteRegistrationForm>({
    resolver: zodResolver(athleteRegistrationSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      legalFullName: '',
      dateOfBirth: '',
      gender: 'male' as const,
      email: '',
      phone: '',
      nationality: 'Namibian',
      region: '',
      club: '',
      belt: '',
      category: '',
      emergencyContact: '',
      emergencyPhone: '',
      medicalConditions: '',
    }
  });

  const registerMutation = useMutation({
    mutationFn: async (data: AthleteRegistrationForm) => {
      const formData = new FormData();
      
      Object.entries(data).forEach(([key, value]) => {
        if (value) formData.append(key, value);
      });
      
      if (selectedImage) {
        formData.append('profileImage', selectedImage);
      }
      
      if (selectedBirthCertificate) {
        formData.append('birthCertificate', selectedBirthCertificate);
      }
      
      if (selectedPassport) {
        formData.append('passport', selectedPassport);
      }

      const response = await fetch('/api/athletes', {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Registration failed');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/athletes'] });
      setIsSubmitted(true);
      toast({ title: 'Registration Submitted!', description: 'Your registration is pending admin approval.' });
    },
    onError: (error: Error) => {
      toast({ title: 'Registration Failed', description: error.message, variant: 'destructive' });
    }
  });

  const onSubmit = (data: AthleteRegistrationForm) => {
    registerMutation.mutate(data);
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBirthCertificateChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedBirthCertificate(file);
    }
  };

  const handlePassportChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedPassport(file);
    }
  };

  const regions = [
    'Erongo', 'Hardap', 'Karas', 'Kavango East', 'Kavango West', 
    'Khomas', 'Kunene', 'Ohangwena', 'Omaheke', 'Omusati', 
    'Oshana', 'Oshikoto', 'Otjozondjupa', 'Zambezi'
  ];

  const nationalities = [
    'Namibian', 'South African', 'Botswanan', 'Zimbabwean', 'Zambian', 
    'Angolan', 'Other African', 'Other International'
  ];

  const belts = [
    'White Belt (10th Kyu)', 'Yellow Belt (9th Kyu)', 'Orange Belt (8th Kyu)',
    'Green Belt (7th Kyu)', 'Blue Belt (6th Kyu)', 'Purple Belt (5th Kyu)',
    'Brown Belt (4th Kyu)', 'Brown Belt (3rd Kyu)', 'Brown Belt (2nd Kyu)', 'Brown Belt (1st Kyu)',
    'Black Belt (1st Dan)', 'Black Belt (2nd Dan)', 'Black Belt (3rd Dan)',
    'Black Belt (4th Dan)', 'Black Belt (5th Dan)', 'Black Belt (6th Dan+)'
  ];

  const categories = [
    'Senior Male (-60kg)', 'Senior Male (-67kg)', 'Senior Male (-75kg)', 'Senior Male (-84kg)', 'Senior Male (+84kg)',
    'Senior Female (-50kg)', 'Senior Female (-55kg)', 'Senior Female (-61kg)', 'Senior Female (-68kg)', 'Senior Female (+68kg)',
    'Under 21 Male (-60kg)', 'Under 21 Male (-67kg)', 'Under 21 Male (-75kg)', 'Under 21 Male (-84kg)', 'Under 21 Male (+84kg)',
    'Under 21 Female (-50kg)', 'Under 21 Female (-55kg)', 'Under 21 Female (-61kg)', 'Under 21 Female (-68kg)', 'Under 21 Female (+68kg)',
    'Junior Male (-55kg)', 'Junior Male (-61kg)', 'Junior Male (-68kg)', 'Junior Male (-76kg)', 'Junior Male (+76kg)',
    'Junior Female (-48kg)', 'Junior Female (-53kg)', 'Junior Female (-59kg)', 'Junior Female (-66kg)', 'Junior Female (+66kg)',
    'Cadet Male (-40kg)', 'Cadet Male (-45kg)', 'Cadet Male (-50kg)', 'Cadet Male (-55kg)', 'Cadet Male (+55kg)',
    'Cadet Female (-42kg)', 'Cadet Female (-47kg)', 'Cadet Female (-52kg)', 'Cadet Female (+52kg)',
    'Senior Kata Male', 'Senior Kata Female', 'Junior Kata Male', 'Junior Kata Female', 'Cadet Kata Male', 'Cadet Kata Female'
  ];

  if (isSubmitted) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4 pt-24">
          <Card className="w-full max-w-2xl">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-amber-500 rounded-full flex items-center justify-center mb-4">
                <Clock className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl">Registration Submitted!</CardTitle>
              <CardDescription className="text-base mt-2">
                Your registration is now <span className="font-semibold text-amber-600">pending approval</span>.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-800">
                    <p className="font-medium mb-1">What happens next?</p>
                    <ul className="list-disc list-inside space-y-1 text-amber-700">
                      <li>An NKF administrator will review your registration</li>
                      <li>Your documents (birth certificate, passport, photo) will be verified</li>
                      <li>You will receive an email once your registration is approved or if additional information is needed</li>
                    </ul>
                  </div>
                </div>
              </div>
              <div className="text-center pt-4">
                <Button onClick={() => window.location.href = '/'} className="mt-4">
                  Return to Home
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 py-12 px-4 pt-24">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mb-4">
              <UserPlus className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Athlete Registration Portal</h1>
            <p className="text-lg text-gray-600 mt-2">Join the Namibia Karate Federation</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Athlete Registration Form</CardTitle>
              <CardDescription>
                Complete your registration to become an official member of the NKF and participate in events.
                All registrations require admin approval.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                {/* Personal Information */}
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Personal Information</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="firstName">First Name *</Label>
                      <Input
                        id="firstName"
                        {...form.register('firstName')}
                        className={form.formState.errors.firstName ? 'border-red-500' : ''}
                      />
                      {form.formState.errors.firstName && (
                        <p className="text-red-500 text-sm mt-1">{form.formState.errors.firstName.message}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="lastName">Last Name *</Label>
                      <Input
                        id="lastName"
                        {...form.register('lastName')}
                        className={form.formState.errors.lastName ? 'border-red-500' : ''}
                      />
                      {form.formState.errors.lastName && (
                        <p className="text-red-500 text-sm mt-1">{form.formState.errors.lastName.message}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="legalFullName">Legal Full Name (as per Birth Certificate) *</Label>
                    <Input
                      id="legalFullName"
                      {...form.register('legalFullName')}
                      placeholder="Enter your full legal name exactly as it appears on your birth certificate"
                      className={form.formState.errors.legalFullName ? 'border-red-500' : ''}
                    />
                    {form.formState.errors.legalFullName && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.legalFullName.message}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                      <Input
                        id="dateOfBirth"
                        type="date"
                        {...form.register('dateOfBirth')}
                        className={form.formState.errors.dateOfBirth ? 'border-red-500' : ''}
                      />
                      {form.formState.errors.dateOfBirth && (
                        <p className="text-red-500 text-sm mt-1">{form.formState.errors.dateOfBirth.message}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="gender">Gender *</Label>
                      <Select onValueChange={(value) => form.setValue('gender', value as 'male' | 'female')} defaultValue="male">
                        <SelectTrigger>
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                        </SelectContent>
                      </Select>
                      {form.formState.errors.gender && (
                        <p className="text-red-500 text-sm mt-1">{form.formState.errors.gender.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        {...form.register('email')}
                        className={form.formState.errors.email ? 'border-red-500' : ''}
                      />
                      {form.formState.errors.email && (
                        <p className="text-red-500 text-sm mt-1">{form.formState.errors.email.message}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="phone">Phone Number *</Label>
                      <Input
                        id="phone"
                        {...form.register('phone')}
                        placeholder="+264..."
                        className={form.formState.errors.phone ? 'border-red-500' : ''}
                      />
                      {form.formState.errors.phone && (
                        <p className="text-red-500 text-sm mt-1">{form.formState.errors.phone.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="nationality">Nationality *</Label>
                      <Select onValueChange={(value) => form.setValue('nationality', value)} defaultValue="Namibian">
                        <SelectTrigger>
                          <SelectValue placeholder="Select nationality" />
                        </SelectTrigger>
                        <SelectContent>
                          {nationalities.map(nat => (
                            <SelectItem key={nat} value={nat}>{nat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {form.formState.errors.nationality && (
                        <p className="text-red-500 text-sm mt-1">{form.formState.errors.nationality.message}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="region">Region *</Label>
                      <Select onValueChange={(value) => form.setValue('region', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select region" />
                        </SelectTrigger>
                        <SelectContent>
                          {regions.map(region => (
                            <SelectItem key={region} value={region}>{region}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {form.formState.errors.region && (
                        <p className="text-red-500 text-sm mt-1">{form.formState.errors.region.message}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Karate Information */}
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Karate Information</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="club">Club/Dojo *</Label>
                      <Input
                        id="club"
                        {...form.register('club')}
                        placeholder="Enter your dojo/club name"
                        className={form.formState.errors.club ? 'border-red-500' : ''}
                      />
                      {form.formState.errors.club && (
                        <p className="text-red-500 text-sm mt-1">{form.formState.errors.club.message}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="belt">Belt Level *</Label>
                      <Select onValueChange={(value) => form.setValue('belt', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select belt level" />
                        </SelectTrigger>
                        <SelectContent>
                          {belts.map(belt => (
                            <SelectItem key={belt} value={belt}>{belt}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {form.formState.errors.belt && (
                        <p className="text-red-500 text-sm mt-1">{form.formState.errors.belt.message}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="category">Competition Category *</Label>
                    <Select onValueChange={(value) => form.setValue('category', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select competition category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(cat => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {form.formState.errors.category && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.category.message}</p>
                    )}
                  </div>
                </div>

                {/* Emergency Contact */}
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Emergency Contact</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="emergencyContact">Emergency Contact Name *</Label>
                      <Input
                        id="emergencyContact"
                        {...form.register('emergencyContact')}
                        className={form.formState.errors.emergencyContact ? 'border-red-500' : ''}
                      />
                      {form.formState.errors.emergencyContact && (
                        <p className="text-red-500 text-sm mt-1">{form.formState.errors.emergencyContact.message}</p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="emergencyPhone">Emergency Contact Phone *</Label>
                      <Input
                        id="emergencyPhone"
                        {...form.register('emergencyPhone')}
                        className={form.formState.errors.emergencyPhone ? 'border-red-500' : ''}
                      />
                      {form.formState.errors.emergencyPhone && (
                        <p className="text-red-500 text-sm mt-1">{form.formState.errors.emergencyPhone.message}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="medicalConditions">Medical Conditions</Label>
                    <Textarea
                      id="medicalConditions"
                      {...form.register('medicalConditions')}
                      placeholder="List any medical conditions, allergies, or medications (optional)"
                      rows={3}
                    />
                  </div>
                </div>

                {/* Document Uploads */}
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Required Documents</h3>
                  
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                    <p className="text-sm text-blue-800">
                      Please upload clear, legible copies of the following documents. These are required for verification.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Profile Photo */}
                    <div className="space-y-2">
                      <Label>Profile Photo *</Label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors">
                        {imagePreview ? (
                          <div className="space-y-2">
                            <img src={imagePreview} alt="Preview" className="w-24 h-24 object-cover rounded-full mx-auto" />
                            <p className="text-sm text-green-600">Photo selected</p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <Camera className="w-8 h-8 mx-auto text-gray-400" />
                            <p className="text-sm text-gray-500">Headshot photo</p>
                          </div>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                          id="profileImage"
                        />
                        <label htmlFor="profileImage" className="cursor-pointer">
                          <Button type="button" variant="outline" size="sm" className="mt-2" asChild>
                            <span><Upload className="w-4 h-4 mr-2" />Upload Photo</span>
                          </Button>
                        </label>
                      </div>
                    </div>

                    {/* Birth Certificate */}
                    <div className="space-y-2">
                      <Label>Birth Certificate *</Label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors">
                        {selectedBirthCertificate ? (
                          <div className="space-y-2">
                            <FileText className="w-8 h-8 mx-auto text-green-500" />
                            <p className="text-sm text-green-600 truncate">{selectedBirthCertificate.name}</p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <FileText className="w-8 h-8 mx-auto text-gray-400" />
                            <p className="text-sm text-gray-500">Birth certificate</p>
                          </div>
                        )}
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={handleBirthCertificateChange}
                          className="hidden"
                          id="birthCertificate"
                        />
                        <label htmlFor="birthCertificate" className="cursor-pointer">
                          <Button type="button" variant="outline" size="sm" className="mt-2" asChild>
                            <span><Upload className="w-4 h-4 mr-2" />Upload</span>
                          </Button>
                        </label>
                      </div>
                    </div>

                    {/* Passport */}
                    <div className="space-y-2">
                      <Label>Passport (Bio Page) *</Label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors">
                        {selectedPassport ? (
                          <div className="space-y-2">
                            <FileText className="w-8 h-8 mx-auto text-green-500" />
                            <p className="text-sm text-green-600 truncate">{selectedPassport.name}</p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <FileText className="w-8 h-8 mx-auto text-gray-400" />
                            <p className="text-sm text-gray-500">Passport bio page</p>
                          </div>
                        )}
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={handlePassportChange}
                          className="hidden"
                          id="passport"
                        />
                        <label htmlFor="passport" className="cursor-pointer">
                          <Button type="button" variant="outline" size="sm" className="mt-2" asChild>
                            <span><Upload className="w-4 h-4 mr-2" />Upload</span>
                          </Button>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Submit */}
                <div className="pt-6 border-t">
                  <Button 
                    type="submit" 
                    className="w-full md:w-auto bg-blue-600 hover:bg-blue-700"
                    disabled={registerMutation.isPending}
                  >
                    {registerMutation.isPending ? 'Submitting...' : 'Submit Registration'}
                  </Button>
                  <p className="text-sm text-gray-500 mt-2">
                    By submitting, you agree to the NKF membership terms and conditions.
                  </p>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
