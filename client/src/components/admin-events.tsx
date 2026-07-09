import { getAdminPassword } from "@/lib/admin-auth";
import { useState, useCallback, useEffect } from 'react';
import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';

import { Event, InsertEvent, insertEventSchema } from '@shared/schema';
import { Calendar, MapPin, Users, Plus, Edit3, Image, Settings, Clock, FileText, Globe, Trash2, ChevronLeft, ChevronRight, User, Mail, Phone, Award, Grid3X3, BarChart3 } from 'lucide-react';
import { AdminCategoryBuilder } from './admin-category-builder';
import { AdminInvoiceDashboard } from './admin-invoice-dashboard';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CountdownTimer } from '@/components/countdown-timer';
import { z } from 'zod';

// Edit form type that allows string for datetime-local inputs (the DOM always returns strings)
type EventFormValues = Omit<InsertEvent, 'registrationDeadline' | 'lateFeeStartDate' | 'registrationCutoffDate'> & {
  registrationDeadline?: string | null;
  lateFeeStartDate?: string | null;
  registrationCutoffDate?: string | null;
};

const quickRegistrationSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  categories: z.array(z.string()).min(1, "Please select at least one category"),
  notes: z.string().optional(),
});

type QuickRegistration = z.infer<typeof quickRegistrationSchema>;

interface MonthGroup {
  monthKey: string;
  monthLabel: string;
  events: Event[];
}

interface AdminEventsProps {
  isAdminMode: boolean;
}

export default function AdminEvents({ isAdminMode }: AdminEventsProps) {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
  const [isRegistrationDialogOpen, setIsRegistrationDialogOpen] = useState(false);
  const [registrationEvent, setRegistrationEvent] = useState<Event | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [isCategoryBuilderOpen, setIsCategoryBuilderOpen] = useState(false);
  const [categoryBuilderEvent, setCategoryBuilderEvent] = useState<Event | null>(null);
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [dashboardEvent, setDashboardEvent] = useState<Event | null>(null);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'year' | 'month'>('year');
  const [yearIndex, setYearIndex] = useState<number>(0);
  const [monthIndex, setMonthIndex] = useState<number>(0);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: eventsData, isLoading } = useQuery({
    queryKey: ['/api/events'],
    queryFn: async (): Promise<Event[]> => {
      const response = await fetch('/api/events');
      if (!response.ok) throw new Error('Failed to fetch events');
      return response.json();
    }
  });

  // Sort events chronologically (nearest events first) as frontend backup
  const events = React.useMemo(() => {
    if (!eventsData) return [];
    return [...eventsData].sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return dateA.getTime() - dateB.getTime();
    });
  }, [eventsData]);

  // Helper function to parse free-form date strings like "July 2-6, 2025" or "November 22, 2025"
  const parseDateString = (dateStr: string): Date | null => {
    if (!dateStr) return null;
    
    // Try direct parsing first (for ISO dates)
    const directParse = new Date(dateStr);
    if (!isNaN(directParse.getTime())) {
      return directParse;
    }
    
    // Month name mapping
    const monthNames: { [key: string]: number } = {
      'january': 0, 'jan': 0,
      'february': 1, 'feb': 1,
      'march': 2, 'mar': 2,
      'april': 3, 'apr': 3,
      'may': 4,
      'june': 5, 'jun': 5,
      'july': 6, 'jul': 6,
      'august': 7, 'aug': 7,
      'september': 8, 'sep': 8, 'sept': 8,
      'october': 9, 'oct': 9,
      'november': 10, 'nov': 10,
      'december': 11, 'dec': 11
    };
    
    // Try to extract month and year from various formats
    // Pattern: "Month Day-Day, Year" (e.g., "July 2-6, 2025")
    // Pattern: "Month Day, Year" (e.g., "November 22, 2025")
    // Pattern: "Day Month Year" (e.g., "22 November 2025")
    const normalizedStr = dateStr.toLowerCase().trim();
    
    // Extract year (4 digits)
    const yearMatch = normalizedStr.match(/\b(20\d{2}|19\d{2})\b/);
    const year = yearMatch ? parseInt(yearMatch[1]) : new Date().getFullYear();
    
    // Try to find month name
    for (const [monthName, monthIndex] of Object.entries(monthNames)) {
      if (normalizedStr.includes(monthName)) {
        return new Date(year, monthIndex, 1);
      }
    }
    
    // Last resort: try numeric date patterns like "2025-07-02"
    const numericMatch = normalizedStr.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (numericMatch) {
      return new Date(parseInt(numericMatch[1]), parseInt(numericMatch[2]) - 1, parseInt(numericMatch[3]));
    }
    
    // If all parsing fails, return null
    return null;
  };

  // Group events by month
  const eventsByMonth = React.useMemo((): MonthGroup[] => {
    if (!events || events.length === 0) return [];
    
    const monthGroups = new Map<string, Event[]>();
    
    events.forEach((event) => {
      const parsedDate = parseDateString(event.date);
      
      let monthKey: string;
      if (parsedDate) {
        monthKey = `${parsedDate.getFullYear()}-${String(parsedDate.getMonth() + 1).padStart(2, '0')}`;
      } else {
        // Fallback: put unrecognized dates in a special "Other" group at the end
        monthKey = '9999-99';
      }
      
      if (!monthGroups.has(monthKey)) {
        monthGroups.set(monthKey, []);
      }
      monthGroups.get(monthKey)!.push(event);
    });
    
    // Convert to array and sort by date
    const sortedMonths = Array.from(monthGroups.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([monthKey, monthEvents]) => {
        if (monthKey === '9999-99') {
          return {
            monthKey,
            monthLabel: 'Other Events',
            events: monthEvents
          };
        }
        const [year, month] = monthKey.split('-');
        const date = new Date(parseInt(year), parseInt(month) - 1);
        const monthLabel = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        return {
          monthKey,
          monthLabel,
          events: monthEvents
        };
      });
    
    return sortedMonths;
  }, [events]);

  // Extract available years from events
  const availableYears = React.useMemo(() => {
    const years = new Set<string>();
    eventsByMonth.forEach((monthGroup) => {
      if (monthGroup.monthKey !== '9999-99') {
        const year = monthGroup.monthKey.split('-')[0];
        years.add(year);
      }
    });
    return Array.from(years).sort();
  }, [eventsByMonth]);

  // Current year and month based on indices
  const currentYear = availableYears[yearIndex] || '';
  const currentMonthGroup = eventsByMonth[monthIndex];

  // Navigation handlers for Year View
  const goToPrevYear = useCallback(() => {
    if (yearIndex > 0) {
      setYearIndex(yearIndex - 1);
    }
  }, [yearIndex]);

  const goToNextYear = useCallback(() => {
    if (yearIndex < availableYears.length - 1) {
      setYearIndex(yearIndex + 1);
    }
  }, [yearIndex, availableYears.length]);

  // Navigation handlers for Month View
  const goToPrevMonth = useCallback(() => {
    if (monthIndex > 0) {
      setMonthIndex(monthIndex - 1);
    }
  }, [monthIndex]);

  const goToNextMonth = useCallback(() => {
    if (monthIndex < eventsByMonth.length - 1) {
      setMonthIndex(monthIndex + 1);
    }
  }, [monthIndex, eventsByMonth.length]);

  // Get events for year view (all events for the selected year)
  const eventsForYear = React.useMemo((): MonthGroup[] => {
    if (!currentYear) return [];
    return eventsByMonth.filter((mg) => mg.monthKey.startsWith(currentYear) && mg.monthKey !== '9999-99');
  }, [eventsByMonth, currentYear]);

  // Get events for current month view
  const eventsForMonth = React.useMemo((): Event[] => {
    if (!currentMonthGroup) return [];
    return currentMonthGroup.events;
  }, [currentMonthGroup]);

  // Total event count for year view
  const yearEventCount = React.useMemo(() => {
    return eventsForYear.reduce((acc, mg) => acc + mg.events.length, 0);
  }, [eventsForYear]);

  const createEventForm = useForm<InsertEvent>({
    resolver: zodResolver(insertEventSchema),
    defaultValues: {
      title: '',
      date: '',
      type: 'Competition',
      description: '',
      gradientFrom: 'from-blue-500',
      gradientTo: 'to-purple-600',
      buttonColor: 'bg-blue-600 hover:bg-blue-700',
      registrationOpen: true,
      venue: '',
      requirements: '',
      contactEmail: ''
    }
  });

  const editEventForm = useForm<EventFormValues>({
    resolver: zodResolver(insertEventSchema)
  });

  const registrationForm = useForm<QuickRegistration>({
    resolver: zodResolver(quickRegistrationSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      categories: [],
      notes: '',
    }
  });

  const registrationMutation = useMutation({
    mutationFn: async (data: QuickRegistration & { eventId: string; eventTitle: string }) => {
      const response = await fetch('/api/event-registrations/quick', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`Failed to register: ${errorData}`);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      setIsRegistrationDialogOpen(false);
      setRegistrationEvent(null);
      setSelectedCategories([]);
      registrationForm.reset();
      toast({ 
        title: 'Registration Successful!', 
        description: 'You have been registered for this event. A confirmation email will be sent shortly.' 
      });
    },
    onError: (error: Error) => {
      toast({ 
        title: 'Registration Failed', 
        description: error.message, 
        variant: 'destructive' 
      });
    }
  });

  const handleRegistration = (data: QuickRegistration) => {
    if (registrationEvent) {
      registrationMutation.mutate({
        ...data,
        categories: selectedCategories,
        eventId: registrationEvent.id,
        eventTitle: registrationEvent.title
      });
    }
  };

  const openRegistrationDialog = (event: Event) => {
    setRegistrationEvent(event);
    setSelectedCategories([]);
    registrationForm.reset();
    setIsRegistrationDialogOpen(true);
  };

  const toggleCategory = (category: string) => {
    setSelectedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const createMutation = useMutation({
    mutationFn: async (data: InsertEvent) => {
      console.log('Sending event data:', data);
      const response = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) {
        const errorData = await response.text();
        console.error('Server error response:', errorData);
        throw new Error(`Failed to create event: ${response.status} - ${errorData}`);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      setIsCreateDialogOpen(false);
      createEventForm.reset();
      toast({ title: 'Success', description: 'Event created successfully' });
    },
    onError: (error: Error) => {
      console.error('Create event error:', error);
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertEvent> }) => {
      const response = await fetch(`/api/events/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to update event');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      setIsEditDialogOpen(false);
      setSelectedEvent(null);
      toast({ title: 'Success', description: 'Event updated successfully' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/events/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete event');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      toast({ title: 'Success', description: 'Event deleted successfully' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  });

  const handleCreateEvent = (data: InsertEvent) => {
    console.log('Form data before mutation:', data);
    console.log('Form errors:', createEventForm.formState.errors);
    
    // Fix date format to ensure it uses current year if no year is specified
    const processedData = {
      ...data,
      date: formatEventDate(data.date)
    };
    console.log('Processed event data:', processedData);
    
    createMutation.mutate(processedData);
  };

  // Helper function to fix date format
  const formatEventDate = (dateStr: string): string => {
    // If date already has a year (4 digits), return as is
    if (/\b(20\d{2}|19\d{2})\b/.test(dateStr)) {
      return dateStr;
    }
    
    // If date is like "November 22" or "Nov 22", add current year
    const currentYear = new Date().getFullYear();
    
    // Handle formats like "November 22", "Nov 22", "22 November", etc.
    const monthDayPattern = /^(\w+)\s+(\d{1,2})$/; // "November 22"
    const dayMonthPattern = /^(\d{1,2})\s+(\w+)$/; // "22 November"
    
    if (monthDayPattern.test(dateStr.trim())) {
      return `${dateStr.trim()}, ${currentYear}`;
    } else if (dayMonthPattern.test(dateStr.trim())) {
      return `${dateStr.trim()} ${currentYear}`;
    }
    
    // For other formats, try to append current year
    return `${dateStr.trim()}, ${currentYear}`;
  };

  const handleEditEvent = (data: EventFormValues) => {
    if (selectedEvent) {
      // Fix date format for edit as well
      const processedData = {
        ...data,
        date: formatEventDate(data.date)
      };
      updateMutation.mutate({ id: selectedEvent.id, data: processedData as InsertEvent });
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid File",
          description: "Please select an image file",
          variant: "destructive"
        });
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please select an image smaller than 5MB",
          variant: "destructive"
        });
        return;
      }
      
      setSelectedImageFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageUpload = () => {
    if (selectedImageFile && selectedEvent) {
      // Convert file to base64 data URL
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        updateMutation.mutate({ 
          id: selectedEvent.id, 
          data: { customImageUrl: dataUrl, aiGenerated: false } 
        });
        setIsImageDialogOpen(false);
        setSelectedImageFile(null);
        setImagePreview(null);
        toast({
          title: "Image Updated",
          description: "Event image has been successfully updated"
        });
      };
      reader.readAsDataURL(selectedImageFile);
    }
  };

  const handleImageUpdate = (eventId: string, imageUrl: string) => {
    updateMutation.mutate({ 
      id: eventId, 
      data: { customImageUrl: imageUrl, aiGenerated: false } 
    });
    setIsImageDialogOpen(false);
  };

  const handleDeleteEvent = (eventId: string, eventTitle: string) => {
    if (window.confirm(`Are you sure you want to delete "${eventTitle}"? This action cannot be undone.`)) {
      deleteMutation.mutate(eventId);
    }
  };

  const openCategoryBuilder = (event: Event) => {
    setCategoryBuilderEvent(event);
    setIsCategoryBuilderOpen(true);
  };

  const openDashboard = (event: Event) => {
    setDashboardEvent(event);
    setIsDashboardOpen(true);
  };

  const openEditDialog = (event: Event) => {
    setSelectedEvent(event);
    editEventForm.reset({
      title: event.title,
      date: event.date,
      type: event.type,
      description: event.description,
      gradientFrom: event.gradientFrom,
      gradientTo: event.gradientTo,
      buttonColor: event.buttonColor,
      registrationOpen: event.registrationOpen,
      venue: event.venue || '',
      requirements: event.requirements || '',
      contactEmail: event.contactEmail || '',
      maxParticipants: event.maxParticipants || undefined,
      baseFee: event.baseFee || '',
      adminFee: event.adminFee || '',
      lateFeeAmount: event.lateFeeAmount ? String(event.lateFeeAmount) : '',
    });
    // Set lateFeeStartDate as a datetime-local compatible string
    if (event.lateFeeStartDate) {
      editEventForm.setValue('lateFeeStartDate', new Date(event.lateFeeStartDate).toISOString().slice(0, 16));
    }
    setIsEditDialogOpen(true);
  };

  const openImageDialog = (event: Event) => {
    setSelectedEvent(event);
    setSelectedImageFile(null);
    setImagePreview(null);
    setIsImageDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Upcoming Events</h2>
          <p className="text-lg text-gray-700 max-w-3xl mx-auto">
            Our interactive event calendar centralizes information on upcoming matches, tournaments, and events. Users can filter events by category and add them to personal calendars.
          </p>
          {isAdminMode && (
            <div className="flex justify-center mt-6">
              <Badge variant="secondary" className="bg-orange-100 text-orange-800 px-4 py-2">
                <Settings className="w-4 h-4 mr-2" />
                Admin Mode
              </Badge>
            </div>
          )}
        </div>

        {isAdminMode && (
          <div className="flex justify-center mb-8">
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-green-600 hover:bg-green-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Create New Event
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create New Event</DialogTitle>
                  <DialogDescription>
                    Add a new event to the upcoming events section.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={createEventForm.handleSubmit(handleCreateEvent)} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="title">Event Title *</Label>
                      <Input {...createEventForm.register('title')} placeholder="Event name" />
                      {createEventForm.formState.errors.title && (
                        <p className="text-sm text-red-500 mt-1">{createEventForm.formState.errors.title.message}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="date">Date *</Label>
                      <Input {...createEventForm.register('date')} placeholder="July 2-6, 2025" />
                      {createEventForm.formState.errors.date && (
                        <p className="text-sm text-red-500 mt-1">{createEventForm.formState.errors.date.message}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="type">Event Type *</Label>
                      <Select 
                        value={createEventForm.watch('type')}
                        onValueChange={(value) => createEventForm.setValue('type', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Competition">Competition</SelectItem>
                          <SelectItem value="Training">Training</SelectItem>
                          <SelectItem value="International">International</SelectItem>
                          <SelectItem value="Seminar">Seminar</SelectItem>
                          <SelectItem value="N.A.">N.A.</SelectItem>
                        </SelectContent>
                      </Select>
                      {createEventForm.formState.errors.type && (
                        <p className="text-sm text-red-500 mt-1">{createEventForm.formState.errors.type.message}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="venue">Venue</Label>
                      <Input {...createEventForm.register('venue')} placeholder="Event location" />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="description">Description *</Label>
                    <Textarea {...createEventForm.register('description')} rows={3} placeholder="Event description" />
                    {createEventForm.formState.errors.description && (
                      <p className="text-sm text-red-500 mt-1">{createEventForm.formState.errors.description.message}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="maxParticipants">Max Participants</Label>
                      <Input 
                        type="number" 
                        {...createEventForm.register('maxParticipants', { valueAsNumber: true })} 
                        placeholder="Optional limit" 
                      />
                    </div>
                    <div>
                      <Label htmlFor="contactEmail">Contact Email</Label>
                      <Input {...createEventForm.register('contactEmail')} placeholder="contact@nkf.na" />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="requirements">Requirements</Label>
                    <Textarea {...createEventForm.register('requirements')} rows={2} placeholder="Event requirements or prerequisites" />
                  </div>

                  {/* Registration Fees */}
                  <div>
                    <Label className="font-semibold">Registration Fees (NAD)</Label>
                    <div className="grid grid-cols-2 gap-3 mt-2">
                      <div>
                        <Label htmlFor="create_baseFee" className="text-xs text-gray-600">Base Entry Fee</Label>
                        <Input {...createEventForm.register('baseFee')} placeholder="e.g. 150" />
                      </div>
                      <div>
                        <Label htmlFor="create_adminFee" className="text-xs text-gray-600">Admin Fee</Label>
                        <Input {...createEventForm.register('adminFee')} placeholder="e.g. 50" />
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Division fees are set per-category in the Category Builder</p>
                  </div>

                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={createMutation.isPending}>
                      {createMutation.isPending ? 'Creating...' : 'Create Event'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        )}

        {/* View Mode Toggle and Navigation */}
        {eventsByMonth.length > 0 && (
          <div className="flex flex-col items-center gap-4 mb-8">
            {/* Toggle Buttons */}
            <div className="flex gap-2">
              <Button
                variant={viewMode === 'year' ? 'default' : 'outline'}
                onClick={() => setViewMode('year')}
                className={viewMode === 'year' ? 'bg-blue-600 hover:bg-blue-700' : ''}
                data-testid="button-year-view"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Year View
              </Button>
              <Button
                variant={viewMode === 'month' ? 'default' : 'outline'}
                onClick={() => setViewMode('month')}
                className={viewMode === 'month' ? 'bg-blue-600 hover:bg-blue-700' : ''}
                data-testid="button-month-view"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Month
              </Button>
            </div>

            {/* Navigation with Arrows */}
            <div className="flex items-center gap-4">
              {viewMode === 'year' ? (
                /* Year Navigation */
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={goToPrevYear}
                    disabled={yearIndex === 0}
                    className="rounded-full"
                    data-testid="button-prev-year"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </Button>
                  <div className="text-center min-w-[120px]">
                    <span className="text-2xl font-bold text-blue-600" data-testid="current-year">
                      {currentYear}
                    </span>
                    <p className="text-sm text-gray-500">{yearEventCount} event{yearEventCount !== 1 ? 's' : ''}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={goToNextYear}
                    disabled={yearIndex >= availableYears.length - 1}
                    className="rounded-full"
                    data-testid="button-next-year"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                </div>
              ) : (
                /* Month Navigation */
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={goToPrevMonth}
                    disabled={monthIndex === 0}
                    className="rounded-full"
                    data-testid="button-prev-month"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </Button>
                  <div className="text-center min-w-[180px]">
                    <span className="text-2xl font-bold text-blue-600" data-testid="current-month">
                      {currentMonthGroup?.monthLabel || 'No Events'}
                    </span>
                    <p className="text-sm text-gray-500">{eventsForMonth.length} event{eventsForMonth.length !== 1 ? 's' : ''}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={goToNextMonth}
                    disabled={monthIndex >= eventsByMonth.length - 1}
                    className="rounded-full"
                    data-testid="button-next-month"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Events Display - Year View or Month View */}
        {viewMode === 'year' ? (
          /* Year View - All events for the selected year */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-4">
            {eventsForYear.flatMap((monthGroup) =>
              monthGroup.events.map((event) => (
                <Card key={event.id} className="overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:scale-105 hover:shadow-2xl cursor-pointer">
                  <div className={`h-48 bg-gradient-to-br ${event.gradientFrom} ${event.gradientTo} relative`}>
                    {event.customImageUrl && (
                      <img 
                        src={event.customImageUrl} 
                        alt={event.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                    {!event.customImageUrl && event.imageUrl && (
                      <img 
                        src={event.imageUrl} 
                        alt={event.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                    {isAdminMode && (
                      <div className="absolute top-2 right-2 flex gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => openImageDialog(event)}
                        >
                          <Image className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => openEditDialog(event)}
                        >
                          <Edit3 className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openCategoryBuilder(event)}
                          title="Manage Categories"
                        >
                          <Grid3X3 className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openDashboard(event)}
                          title="Entry Dashboard & Invoices"
                          className="border-blue-600 text-blue-400 hover:bg-blue-800/30"
                        >
                          <BarChart3 className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteEvent(event.id, event.title)}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                  
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <Badge variant="outline" className="mb-2">
                        {event.type}
                      </Badge>
                      <span className="text-sm text-gray-500">{event.date}</span>
                    </div>
                    <CardTitle className="text-xl">{event.title}</CardTitle>
                    <CardDescription>{event.description}</CardDescription>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="space-y-2 text-sm text-gray-600 mb-4">
                      <CountdownTimer targetDate={event.date} className="mb-3" />
                      {event.venue && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          <span>{event.venue}</span>
                        </div>
                      )}
                      {event.maxParticipants && (
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          <span>{event.currentParticipants || 0}/{event.maxParticipants} registered</span>
                        </div>
                      )}
                    </div>
                    {event.type !== 'N.A.' && event.registrationOpen && (
                      <div className="mt-4">
                        <Button 
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
                          data-testid={`button-register-${event.id}`}
                          onClick={() => openRegistrationDialog(event)}
                        >
                          Register Now
                        </Button>
                      </div>
                    )}
                    {event.type !== 'N.A.' && !event.registrationOpen && (
                      <div className="mt-4">
                        <Button 
                          className="w-full bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg cursor-not-allowed"
                          disabled
                        >
                          Registration Closed
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        ) : (
          /* Month View - Events for the selected month */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-4">
            {eventsForMonth.map((event) => (
              <Card key={event.id} className="overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:scale-105 hover:shadow-2xl cursor-pointer">
                <div className={`h-48 bg-gradient-to-br ${event.gradientFrom} ${event.gradientTo} relative`}>
                  {event.customImageUrl && (
                    <img 
                      src={event.customImageUrl} 
                      alt={event.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                  {!event.customImageUrl && event.imageUrl && (
                    <img 
                      src={event.imageUrl} 
                      alt={event.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                  {isAdminMode && (
                    <div className="absolute top-2 right-2 flex gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => openImageDialog(event)}
                      >
                        <Image className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => openEditDialog(event)}
                      >
                        <Edit3 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openCategoryBuilder(event)}
                        title="Manage Categories"
                      >
                        <Grid3X3 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openDashboard(event)}
                        title="Entry Dashboard & Invoices"
                        className="border-blue-600 text-blue-400 hover:bg-blue-800/30"
                      >
                        <BarChart3 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteEvent(event.id, event.title)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
                
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <Badge variant="outline" className="mb-2">
                      {event.type}
                    </Badge>
                    <span className="text-sm text-gray-500">{event.date}</span>
                  </div>
                  <CardTitle className="text-xl">{event.title}</CardTitle>
                  <CardDescription>{event.description}</CardDescription>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-2 text-sm text-gray-600 mb-4">
                    <CountdownTimer targetDate={event.date} className="mb-3" />
                    {event.venue && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span>{event.venue}</span>
                      </div>
                    )}
                    {event.maxParticipants && (
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        <span>{event.currentParticipants || 0}/{event.maxParticipants} registered</span>
                      </div>
                    )}
                  </div>
                  {event.type !== 'N.A.' && event.registrationOpen && (
                    <div className="mt-4">
                      <Button 
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
                        data-testid={`button-register-${event.id}`}
                        onClick={() => openRegistrationDialog(event)}
                      >
                        Register Now
                      </Button>
                    </div>
                  )}
                  {event.type !== 'N.A.' && !event.registrationOpen && (
                    <div className="mt-4">
                      <Button 
                        className="w-full bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg cursor-not-allowed"
                        disabled
                      >
                        Registration Closed
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Empty State */}
        {eventsByMonth.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg">No upcoming events scheduled</p>
            {isAdminMode && (
              <p className="text-sm mt-2">Click "Create New Event" to add events</p>
            )}
          </div>
        )}

        {/* No Events for Current Selection */}
        {viewMode === 'year' && eventsForYear.length === 0 && eventsByMonth.length > 0 && (
          <div className="text-center py-12 text-gray-500">
            <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg">No events found for {currentYear}</p>
            <p className="text-sm mt-2">Use the arrows to navigate to a different year</p>
          </div>
        )}

        {viewMode === 'month' && eventsForMonth.length === 0 && eventsByMonth.length > 0 && (
          <div className="text-center py-12 text-gray-500">
            <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg">No events found for this month</p>
            <p className="text-sm mt-2">Use the arrows to navigate to a different month</p>
          </div>
        )}

        {/* Edit Event Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Event: {selectedEvent?.title}</DialogTitle>
              <DialogDescription>
                Update event details, logistical information, and settings.
              </DialogDescription>
            </DialogHeader>
            {selectedEvent && (
              <form onSubmit={editEventForm.handleSubmit(handleEditEvent)} className="space-y-6">
                {/* Basic Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Basic Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="title">Event Title *</Label>
                      <Input {...editEventForm.register('title')} />
                    </div>
                    <div>
                      <Label htmlFor="date">Date *</Label>
                      <Input {...editEventForm.register('date')} />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="description">Description *</Label>
                    <Textarea {...editEventForm.register('description')} rows={3} />
                  </div>
                </div>

                {/* Location & Logistics */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    Location & Logistics
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="venue">Venue/Place *</Label>
                      <Input {...editEventForm.register('venue')} placeholder="Event location" />
                    </div>
                    <div>
                      <Label htmlFor="type">Event Type</Label>
                      <Select 
                        value={editEventForm.watch('type')} 
                        onValueChange={(value) => editEventForm.setValue('type', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Competition">Competition</SelectItem>
                          <SelectItem value="Training">Training</SelectItem>
                          <SelectItem value="International">International</SelectItem>
                          <SelectItem value="Seminar">Seminar</SelectItem>
                          <SelectItem value="N.A.">N.A.</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="requirements">Logistical Details & Requirements</Label>
                    <Textarea 
                      {...editEventForm.register('requirements')} 
                      rows={4} 
                      placeholder="Include details about accommodation, transport, equipment, entry requirements, schedule, etc."
                    />
                  </div>
                </div>

                {/* Registration & Contact */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Registration & Contact
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="maxParticipants">Maximum Participants</Label>
                      <Input 
                        type="number" 
                        {...editEventForm.register('maxParticipants', { valueAsNumber: true })} 
                        placeholder="Leave empty for unlimited" 
                      />
                    </div>
                    <div>
                      <Label htmlFor="contactEmail">Contact Email</Label>
                      <Input {...editEventForm.register('contactEmail')} placeholder="contact@nkf.na" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="registrationOpen"
                      {...editEventForm.register('registrationOpen')}
                      className="rounded"
                    />
                    <Label htmlFor="registrationOpen">Registration Open</Label>
                  </div>
                </div>

                {/* Registration Fees (Phase 3) */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Registration Fees (NAD)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="baseFee">Base Entry Fee</Label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        {...editEventForm.register('baseFee')}
                        placeholder="e.g. 150"
                      />
                      <p className="text-xs text-gray-500 mt-1">Per-athlete event entry fee</p>
                    </div>
                    <div>
                      <Label htmlFor="adminFee">Admin / Processing Fee</Label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        {...editEventForm.register('adminFee')}
                        placeholder="e.g. 50"
                      />
                      <p className="text-xs text-gray-500 mt-1">Flat administrative fee per registration</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="lateFeeAmount">Late Entry Fee</Label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        {...editEventForm.register('lateFeeAmount')}
                        placeholder="e.g. 100"
                      />
                      <p className="text-xs text-gray-500 mt-1">Additional fee applied after late-fee start date</p>
                    </div>
                    <div>
                      <Label htmlFor="lateFeeStartDate">Late Fee Start Date</Label>
                      <Input
                        type="datetime-local"
                        {...editEventForm.register('lateFeeStartDate')}
                      />
                    </div>
                  </div>
                  <div className="p-3 bg-blue-50 rounded text-xs text-blue-700">
                    Division (per-category) entry fees are set individually in the Category Builder. Total fee = Base + Admin + Division + Late (if applicable).
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t">
                  <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={updateMutation.isPending}>
                    {updateMutation.isPending ? 'Updating...' : 'Update Event'}
                  </Button>
                </div>
              </form>
            )}
          </DialogContent>
        </Dialog>

        {/* Image Update Dialog */}
        <Dialog open={isImageDialogOpen} onOpenChange={setIsImageDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Change Event Image</DialogTitle>
              <DialogDescription>
                Update the image for {selectedEvent?.title}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="imageFile">Select Image from Device</Label>
                <Input 
                  id="imageFile"
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="mt-1"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Maximum file size: 5MB. Supported formats: JPG, PNG, GIF, WebP
                </p>
              </div>

              {selectedImageFile && (
                <div className="p-3 bg-gray-50 rounded border">
                  <p className="text-sm font-medium">Selected file:</p>
                  <p className="text-xs text-gray-600">{selectedImageFile.name}</p>
                  <p className="text-xs text-gray-500">
                    {(selectedImageFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              )}

              {imagePreview && (
                <div className="space-y-2">
                  <Label>Preview:</Label>
                  <div className="border rounded-lg p-2 bg-gray-50">
                    <img 
                      src={imagePreview} 
                      alt="Preview" 
                      className="w-full h-48 object-cover rounded"
                    />
                  </div>
                </div>
              )}

              <div className="border-t pt-4">
                <p className="text-sm text-gray-600 mb-2">Or enter image URL:</p>
                <Input 
                  id="imageUrl" 
                  placeholder="https://example.com/image.jpg or data:image/..." 
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && selectedEvent) {
                      const input = e.target as HTMLInputElement;
                      if (input.value.trim()) {
                        handleImageUpdate(selectedEvent.id, input.value.trim());
                      }
                    }
                  }}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="outline" onClick={() => {
                  setIsImageDialogOpen(false);
                  setSelectedImageFile(null);
                  setImagePreview(null);
                }}>
                  Cancel
                </Button>
                <Button onClick={selectedImageFile ? handleImageUpload : () => {
                  const input = document.getElementById('imageUrl') as HTMLInputElement;
                  if (input.value.trim() && selectedEvent) {
                    handleImageUpdate(selectedEvent.id, input.value.trim());
                  }
                }} disabled={!selectedImageFile && !(document.getElementById('imageUrl') as HTMLInputElement)?.value?.trim()}>
                  {selectedImageFile ? 'Upload Image' : 'Update from URL'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Event Registration Dialog */}
        <Dialog open={isRegistrationDialogOpen} onOpenChange={setIsRegistrationDialogOpen}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto" data-testid="registration-dialog">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Award className="w-5 h-5 text-blue-600" />
                Event Registration
              </DialogTitle>
              <DialogDescription>
                Register for this event by filling out the form below.
              </DialogDescription>
            </DialogHeader>

            {registrationEvent && (
              <div className="space-y-6">
                {/* Event Summary Card */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-100">
                  <h3 className="font-bold text-lg text-blue-900" data-testid="registration-event-title">
                    {registrationEvent.title}
                  </h3>
                  <div className="mt-2 space-y-1 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>{registrationEvent.date}</span>
                    </div>
                    {registrationEvent.venue && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span>{registrationEvent.venue}</span>
                      </div>
                    )}
                    <Badge variant="outline" className="mt-2">
                      {registrationEvent.type}
                    </Badge>
                  </div>
                </div>

                {/* Registration Form */}
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName" className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        First Name *
                      </Label>
                      <Input 
                        id="firstName"
                        {...registrationForm.register('firstName')} 
                        placeholder="Enter first name"
                        data-testid="input-first-name"
                      />
                      {registrationForm.formState.errors.firstName && (
                        <p className="text-sm text-red-500 mt-1">{registrationForm.formState.errors.firstName.message}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="lastName" className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        Last Name *
                      </Label>
                      <Input 
                        id="lastName"
                        {...registrationForm.register('lastName')} 
                        placeholder="Enter last name"
                        data-testid="input-last-name"
                      />
                      {registrationForm.formState.errors.lastName && (
                        <p className="text-sm text-red-500 mt-1">{registrationForm.formState.errors.lastName.message}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="email" className="flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      Email Address *
                    </Label>
                    <Input 
                      id="email"
                      type="email"
                      {...registrationForm.register('email')} 
                      placeholder="Enter your email"
                      data-testid="input-email"
                    />
                    {registrationForm.formState.errors.email && (
                      <p className="text-sm text-red-500 mt-1">{registrationForm.formState.errors.email.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="phone" className="flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      Phone Number (Optional)
                    </Label>
                    <Input 
                      id="phone"
                      {...registrationForm.register('phone')} 
                      placeholder="Enter phone number"
                      data-testid="input-phone"
                    />
                  </div>

                  {/* Category Selection */}
                  <div>
                    <Label className="flex items-center gap-1 mb-3">
                      <Award className="w-3 h-3" />
                      Select Categories * (choose at least one)
                    </Label>
                    <div className="grid grid-cols-2 gap-3">
                      {['Kata', 'Kumite', 'Team Kata', 'Team Kumite'].map((category) => {
                        const categoryKey = category.toLowerCase().replace(' ', '_');
                        const isSelected = selectedCategories.includes(categoryKey);
                        return (
                          <div 
                            key={category}
                            className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-all ${
                              isSelected
                                ? 'bg-blue-50 border-blue-500 text-blue-700'
                                : 'bg-white border-gray-200 hover:border-blue-300'
                            }`}
                            onClick={() => toggleCategory(categoryKey)}
                            data-testid={`checkbox-category-${category.toLowerCase().replace(' ', '-')}`}
                          >
                            <div className="w-4 h-4 rounded border flex items-center justify-center" style={{
                              backgroundColor: isSelected ? '#3b82f6' : 'white',
                              borderColor: isSelected ? '#3b82f6' : '#d1d5db'
                            }}>
                              {isSelected && (
                                <svg className="w-3 h-3 text-white" fill="none" strokeWidth="2" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </div>
                            <span className="font-medium">{category}</span>
                          </div>
                        );
                      })}
                    </div>
                    {selectedCategories.length === 0 && registrationForm.formState.isSubmitted && (
                      <p className="text-sm text-red-500 mt-2">Please select at least one category</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="notes">Additional Notes (Optional)</Label>
                    <Textarea 
                      id="notes"
                      {...registrationForm.register('notes')} 
                      placeholder="Any additional information or special requirements..."
                      rows={3}
                      data-testid="input-notes"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => {
                        setIsRegistrationDialogOpen(false);
                        setRegistrationEvent(null);
                        setSelectedCategories([]);
                        registrationForm.reset();
                      }}
                      data-testid="button-cancel-registration"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="button" 
                      className="bg-blue-600 hover:bg-blue-700"
                      disabled={registrationMutation.isPending || selectedCategories.length === 0}
                      onClick={async () => {
                        const isValid = await registrationForm.trigger();
                        if (isValid && registrationEvent) {
                          const data = registrationForm.getValues();
                          registrationMutation.mutate({
                            ...data,
                            categories: selectedCategories,
                            eventId: registrationEvent.id,
                            eventTitle: registrationEvent.title
                          });
                        }
                      }}
                      data-testid="button-submit-registration"
                    >
                      {registrationMutation.isPending ? 'Submitting...' : 'Complete Registration'}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Category Builder Dialog */}
        <Dialog open={isCategoryBuilderOpen} onOpenChange={setIsCategoryBuilderOpen}>
          <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto bg-slate-900">
            <DialogHeader>
              <DialogTitle className="text-white">Category Builder</DialogTitle>
              <DialogDescription className="text-slate-400">
                Manage competition categories for {categoryBuilderEvent?.title}
              </DialogDescription>
            </DialogHeader>
            {categoryBuilderEvent && (
              <AdminCategoryBuilder
                eventId={categoryBuilderEvent.id}
                eventTitle={categoryBuilderEvent.title}
                adminToken={getAdminPassword() || ""}
              />
            )}
          </DialogContent>
        </Dialog>

        {/* Invoice Dashboard Dialog */}
        <Dialog open={isDashboardOpen} onOpenChange={setIsDashboardOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-slate-900">
            <DialogHeader>
              <DialogTitle className="text-white flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-blue-400" />
                Entry Dashboard — {dashboardEvent?.title}
              </DialogTitle>
              <DialogDescription className="text-slate-400">
                Live entry summary, category fill status, and printable invoices per style organisation
              </DialogDescription>
            </DialogHeader>
            {dashboardEvent && (
              <AdminInvoiceDashboard
                eventId={dashboardEvent.id}
                adminToken={getAdminPassword() || ""}
              />
            )}
          </DialogContent>
        </Dialog>
    </div>
  );
}