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
import { UserPlus, Award, Upload, Camera, FileText } from 'lucide-react';
import Navigation from '@/components/navigation';

export default function AthleteRegistration() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedBirthCertificate, setSelectedBirthCertificate] = useState<File | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<AthleteRegistrationForm>({
    resolver: zodResolver(athleteRegistrationSchema),
    defaultValues: {
      firstName: '',
      secondName: '',
      surname: '',
      dateOfBirth: '',
      gender: 'male' as const,
      style: '',
      dojo: '',
    }
  });

  const registerMutation = useMutation({
    mutationFn: async (data: AthleteRegistrationForm) => {
      const formData = new FormData();
      
      // Add form fields
      Object.entries(data).forEach(([key, value]) => {
        if (value) formData.append(key, value);
      });
      
      // Add image if selected
      if (selectedImage) {
        formData.append('profileImage', selectedImage);
      }
      
      // Add birth certificate if selected
      if (selectedBirthCertificate) {
        formData.append('birthCertificate', selectedBirthCertificate);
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
      toast({ title: 'Registration Successful!', description: 'Welcome to the Namibia Karate Federation!' });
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

  const regions = [
    'Erongo', 'Hardap', 'Karas', 'Kavango East', 'Kavango West', 
    'Khomas', 'Kunene', 'Ohangwena', 'Omaheke', 'Omusati', 
    'Oshana', 'Oshikoto', 'Otjozondjupa', 'Zambezi'
  ];

  const styles = [
    'Shotokan', 'Kyokushin', 'Goju-Ryu', 'Wado-Ryu', 'Shito-Ryu',
    'Kyokushinkai', 'JKA', 'IOGKF', 'TOGKF', 'Ryushinkan', 
    'Karate Zen', 'JSKA Namibia', 'Traditional Karate'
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
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mb-4">
              <Award className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl">Registration Complete!</CardTitle>
            <CardDescription>
              Welcome to the Namibia Karate Federation family. You will receive a confirmation email shortly.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button onClick={() => window.location.href = '/'} className="mt-4">
              Return to Home
            </Button>
          </CardContent>
        </Card>
      </div>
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
                    <Label htmlFor="surname">Surname *</Label>
                    <Input
                      id="surname"
                      {...form.register('surname')}
                      className={form.formState.errors.surname ? 'border-red-500' : ''}
                    />
                    {form.formState.errors.surname && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.surname.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="secondName">2nd Name</Label>
                    <Input
                      id="secondName"
                      {...form.register('secondName')}
                      placeholder="Optional middle name"
                    />
                  </div>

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
                </div>

                <div>
                  <Label htmlFor="gender">Gender *</Label>
                  <Select onValueChange={(value) => form.setValue('gender', value as 'male' | 'female')}>
                    <SelectTrigger className={form.formState.errors.gender ? 'border-red-500' : ''}>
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

              {/* Karate Information */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Karate Information</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="style">Style *</Label>
                    <Select onValueChange={(value) => form.setValue('style', value)}>
                      <SelectTrigger className={form.formState.errors.style ? 'border-red-500' : ''}>
                        <SelectValue placeholder="Select karate style" />
                      </SelectTrigger>
                      <SelectContent>
                        {styles.map((style) => (
                          <SelectItem key={style} value={style}>{style}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {form.formState.errors.style && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.style.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="dojo">Dojo / City *</Label>
                    <Input
                      id="dojo"
                      {...form.register('dojo')}
                      placeholder="Enter your dojo or city"
                      className={form.formState.errors.dojo ? 'border-red-500' : ''}
                    />
                    {form.formState.errors.dojo && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.dojo.message}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Document Uploads */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Upload Documents</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Photo Upload */}
                  <div className="flex flex-col items-center space-y-4">
                    <h4 className="text-md font-medium text-gray-700">Profile Photo</h4>
                    <div className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50">
                      {imagePreview ? (
                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        <div className="text-center">
                          <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-500">Photo</p>
                        </div>
                      )}
                    </div>
                    
                    <div>
                      <input
                        type="file"
                        id="photo-upload"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => document.getElementById('photo-upload')?.click()}
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Choose Photo
                      </Button>
                    </div>
                    <p className="text-xs text-gray-500 text-center">
                      Upload a clear photo for your athlete profile (Optional)
                    </p>
                  </div>

                  {/* Birth Certificate Upload */}
                  <div className="flex flex-col items-center space-y-4">
                    <h4 className="text-md font-medium text-gray-700">Birth Certificate</h4>
                    <div className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50">
                      {selectedBirthCertificate ? (
                        <div className="text-center">
                          <FileText className="w-8 h-8 text-green-500 mx-auto mb-2" />
                          <p className="text-xs text-green-600 font-medium">Uploaded</p>
                          <p className="text-xs text-gray-500 truncate max-w-24">
                            {selectedBirthCertificate.name}
                          </p>
                        </div>
                      ) : (
                        <div className="text-center">
                          <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-500">Certificate</p>
                        </div>
                      )}
                    </div>
                    
                    <div>
                      <input
                        type="file"
                        id="birth-certificate-upload"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={handleBirthCertificateChange}
                        className="hidden"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => document.getElementById('birth-certificate-upload')?.click()}
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Choose Certificate
                      </Button>
                    </div>
                    <p className="text-xs text-gray-500 text-center">
                      Upload birth certificate (PDF, JPG, PNG - Optional)
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-6">
                <Button 
                  type="submit" 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  disabled={registerMutation.isPending}
                >
                  {registerMutation.isPending ? 'Registering...' : 'Complete Registration'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
        </div>
      </div>
    </>
  );
}