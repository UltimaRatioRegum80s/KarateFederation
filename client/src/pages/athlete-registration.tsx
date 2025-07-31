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
import { UserPlus, Award, MapPin } from 'lucide-react';

export default function AthleteRegistration() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<AthleteRegistrationForm>({
    resolver: zodResolver(athleteRegistrationSchema),
    defaultValues: {
      nationality: 'Namibian',
      region: '',
      belt: '',
      category: '',
      gender: '',
    }
  });

  const registerMutation = useMutation({
    mutationFn: async (data: AthleteRegistrationForm) => {
      const response = await fetch('/api/athletes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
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

  const regions = [
    'Erongo', 'Hardap', 'Karas', 'Kavango East', 'Kavango West', 
    'Khomas', 'Kunene', 'Ohangwena', 'Omaheke', 'Omusati', 
    'Oshana', 'Oshikoto', 'Otjozondjupa', 'Zambezi'
  ];

  const belts = [
    'White Belt (9th Kyu)', 'Yellow Belt (8th Kyu)', 'Orange Belt (7th Kyu)',
    'Green Belt (6th Kyu)', 'Blue Belt (5th Kyu)', 'Brown Belt (4th-1st Kyu)',
    'Black Belt (1st Dan)', 'Black Belt (2nd Dan)', 'Black Belt (3rd Dan)',
    'Black Belt (4th Dan)', 'Black Belt (5th Dan)', 'Black Belt (6th Dan+)'
  ];

  const categories = [
    'Kata Individual', 'Kata Team', 'Kumite Individual', 'Kumite Team', 
    'Youth Kata', 'Youth Kumite', 'Cadet Kata', 'Cadet Kumite',
    'Junior Kata', 'Junior Kumite', 'Senior Kata', 'Senior Kumite'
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 py-12 px-4">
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
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Personal Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    {...form.register('firstName')}
                    className={form.formState.errors.firstName ? 'border-red-500' : ''}
                  />
                  {form.formState.errors.firstName && (
                    <p className="text-sm text-red-500 mt-1">{form.formState.errors.firstName.message}</p>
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
                    <p className="text-sm text-red-500 mt-1">{form.formState.errors.lastName.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    {...form.register('email')}
                    className={form.formState.errors.email ? 'border-red-500' : ''}
                  />
                  {form.formState.errors.email && (
                    <p className="text-sm text-red-500 mt-1">{form.formState.errors.email.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    {...form.register('phone')}
                    placeholder="+264 XX XXX XXXX"
                    className={form.formState.errors.phone ? 'border-red-500' : ''}
                  />
                  {form.formState.errors.phone && (
                    <p className="text-sm text-red-500 mt-1">{form.formState.errors.phone.message}</p>
                  )}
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
                    <p className="text-sm text-red-500 mt-1">{form.formState.errors.dateOfBirth.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="gender">Gender *</Label>
                  <Select onValueChange={(value) => form.setValue('gender', value)}>
                    <SelectTrigger className={form.formState.errors.gender ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.gender && (
                    <p className="text-sm text-red-500 mt-1">{form.formState.errors.gender.message}</p>
                  )}
                </div>
              </div>

              {/* Location Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="region">Region *</Label>
                  <Select onValueChange={(value) => form.setValue('region', value)}>
                    <SelectTrigger className={form.formState.errors.region ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Select your region" />
                    </SelectTrigger>
                    <SelectContent>
                      {regions.map((region) => (
                        <SelectItem key={region} value={region}>{region}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.region && (
                    <p className="text-sm text-red-500 mt-1">{form.formState.errors.region.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="club">Karate Club/Dojo</Label>
                  <Input
                    id="club"
                    {...form.register('club')}
                    placeholder="Enter your club name (optional)"
                  />
                </div>
              </div>

              {/* Karate Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="belt">Current Belt Rank *</Label>
                  <Select onValueChange={(value) => form.setValue('belt', value)}>
                    <SelectTrigger className={form.formState.errors.belt ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Select your belt rank" />
                    </SelectTrigger>
                    <SelectContent>
                      {belts.map((belt) => (
                        <SelectItem key={belt} value={belt}>{belt}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.belt && (
                    <p className="text-sm text-red-500 mt-1">{form.formState.errors.belt.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="category">Competition Category *</Label>
                  <Select onValueChange={(value) => form.setValue('category', value)}>
                    <SelectTrigger className={form.formState.errors.category ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Select your category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category}>{category}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.category && (
                    <p className="text-sm text-red-500 mt-1">{form.formState.errors.category.message}</p>
                  )}
                </div>
              </div>

              {/* Emergency Contact */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="emergencyContact">Emergency Contact Name *</Label>
                  <Input
                    id="emergencyContact"
                    {...form.register('emergencyContact')}
                    className={form.formState.errors.emergencyContact ? 'border-red-500' : ''}
                  />
                  {form.formState.errors.emergencyContact && (
                    <p className="text-sm text-red-500 mt-1">{form.formState.errors.emergencyContact.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="emergencyPhone">Emergency Contact Phone *</Label>
                  <Input
                    id="emergencyPhone"
                    {...form.register('emergencyPhone')}
                    placeholder="+264 XX XXX XXXX"
                    className={form.formState.errors.emergencyPhone ? 'border-red-500' : ''}
                  />
                  {form.formState.errors.emergencyPhone && (
                    <p className="text-sm text-red-500 mt-1">{form.formState.errors.emergencyPhone.message}</p>
                  )}
                </div>
              </div>

              {/* Medical Information */}
              <div>
                <Label htmlFor="medicalConditions">Medical Conditions or Allergies</Label>
                <Textarea
                  id="medicalConditions"
                  {...form.register('medicalConditions')}
                  placeholder="Please list any medical conditions, allergies, or medications that we should be aware of (optional)"
                  rows={3}
                />
              </div>

              <Button 
                type="submit" 
                className="w-full" 
                disabled={registerMutation.isPending}
              >
                {registerMutation.isPending ? 'Registering...' : 'Complete Registration'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}