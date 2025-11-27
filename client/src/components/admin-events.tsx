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
import { useToast } from '@/hooks/use-toast';
import useEmblaCarousel from 'embla-carousel-react';

import { Event, InsertEvent, insertEventSchema } from '@shared/schema';
import { Calendar, MapPin, Users, Plus, Edit3, Image, Settings, Clock, FileText, Globe, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CountdownTimer } from '@/components/countdown-timer';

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
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<string>('all'); // 'all' or '01'-'12'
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

  // Set default year when events load
  useEffect(() => {
    if (availableYears.length > 0 && !selectedYear) {
      setSelectedYear(availableYears[0]);
    }
  }, [availableYears, selectedYear]);

  // Get available months for the selected year
  const availableMonthsForYear = React.useMemo(() => {
    if (!selectedYear) return [];
    return eventsByMonth
      .filter((mg) => mg.monthKey.startsWith(selectedYear))
      .map((mg) => {
        const month = mg.monthKey.split('-')[1];
        const monthName = new Date(parseInt(selectedYear), parseInt(month) - 1).toLocaleDateString('en-US', { month: 'long' });
        return { value: month, label: monthName, eventCount: mg.events.length };
      });
  }, [eventsByMonth, selectedYear]);

  // Filter events based on year and month selection
  const filteredEventGroups = React.useMemo((): MonthGroup[] => {
    if (!selectedYear) return [];
    
    const yearFiltered = eventsByMonth.filter((mg) => mg.monthKey.startsWith(selectedYear));
    
    if (selectedMonth === 'all') {
      return yearFiltered;
    }
    
    return yearFiltered.filter((mg) => mg.monthKey === `${selectedYear}-${selectedMonth}`);
  }, [eventsByMonth, selectedYear, selectedMonth]);

  // Month names for dropdown
  const monthOptions = [
    { value: '01', label: 'January' },
    { value: '02', label: 'February' },
    { value: '03', label: 'March' },
    { value: '04', label: 'April' },
    { value: '05', label: 'May' },
    { value: '06', label: 'June' },
    { value: '07', label: 'July' },
    { value: '08', label: 'August' },
    { value: '09', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' },
  ];

  // Embla carousel setup
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false, align: 'start' });
  const [prevBtnEnabled, setPrevBtnEnabled] = useState(false);
  const [nextBtnEnabled, setNextBtnEnabled] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);
  const scrollTo = useCallback((index: number) => emblaApi && emblaApi.scrollTo(index), [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setPrevBtnEnabled(emblaApi.canScrollPrev());
    setNextBtnEnabled(emblaApi.canScrollNext());
    setCurrentSlide(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
  }, [emblaApi, onSelect]);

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

  const editEventForm = useForm<InsertEvent>({
    resolver: zodResolver(insertEventSchema)
  });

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

  const handleEditEvent = (data: InsertEvent) => {
    if (selectedEvent) {
      // Fix date format for edit as well
      const processedData = {
        ...data,
        date: formatEventDate(data.date)
      };
      updateMutation.mutate({ id: selectedEvent.id, data: processedData });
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
      maxParticipants: event.maxParticipants || undefined
    });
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

        {/* Year and Month Selectors */}
        {eventsByMonth.length > 0 && (
          <div className="flex flex-wrap justify-center items-center gap-4 mb-8">
            {/* Year Selector */}
            <div className="flex items-center gap-2">
              <Label className="text-gray-700 font-medium">Year:</Label>
              <Select value={selectedYear} onValueChange={(value) => {
                setSelectedYear(value);
                setSelectedMonth('all');
              }}>
                <SelectTrigger className="w-32 bg-white" data-testid="select-year">
                  <SelectValue placeholder="Select Year" />
                </SelectTrigger>
                <SelectContent>
                  {availableYears.map((year) => (
                    <SelectItem key={year} value={year}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Month Selector */}
            <div className="flex items-center gap-2">
              <Label className="text-gray-700 font-medium">Month:</Label>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger className="w-40 bg-white" data-testid="select-month">
                  <SelectValue placeholder="Select Month" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Months</SelectItem>
                  {availableMonthsForYear.map((month) => (
                    <SelectItem key={month.value} value={month.value}>
                      {month.label} ({month.eventCount})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Event Count Summary */}
            <div className="text-sm text-gray-500">
              {filteredEventGroups.reduce((acc, mg) => acc + mg.events.length, 0)} event{filteredEventGroups.reduce((acc, mg) => acc + mg.events.length, 0) !== 1 ? 's' : ''}
            </div>
          </div>
        )}

        {/* Events Display - Carousel for month cycling, Grid for "All Months" */}
        {selectedMonth === 'all' ? (
          /* All Months View - Single Grid with all events for the year */
          <div className="relative">
            {/* Year Header */}
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-blue-600 flex items-center justify-center gap-2">
                <Calendar className="w-6 h-6" />
                All Events for {selectedYear}
              </h3>
              <p className="text-gray-500 text-sm mt-1">
                {filteredEventGroups.reduce((acc, mg) => acc + mg.events.length, 0)} event{filteredEventGroups.reduce((acc, mg) => acc + mg.events.length, 0) !== 1 ? 's' : ''} across {filteredEventGroups.length} month{filteredEventGroups.length !== 1 ? 's' : ''}
              </p>
            </div>

            {/* All Events Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-4">
              {filteredEventGroups.flatMap((monthGroup) =>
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
                      {event.type !== 'N.A.' && (
                        <div className="mt-4">
                          <Button 
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
                            data-testid={`button-register-${event.id}`}
                            onClick={() => {
                              console.log('Register button clicked for:', event.title);
                            }}
                          >
                            Register Now
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        ) : (
          /* Specific Month View - Carousel for cycling through months */
          <div className="relative">
            {/* Navigation Arrows */}
            <Button
              variant="outline"
              size="icon"
              onClick={scrollPrev}
              disabled={!prevBtnEnabled}
              className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg hover:bg-gray-100 rounded-full w-12 h-12 ${
                !prevBtnEnabled ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              data-testid="button-carousel-prev"
            >
              <ChevronLeft className="w-6 h-6" />
            </Button>

            <Button
              variant="outline"
              size="icon"
              onClick={scrollNext}
              disabled={!nextBtnEnabled}
              className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg hover:bg-gray-100 rounded-full w-12 h-12 ${
                !nextBtnEnabled ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              data-testid="button-carousel-next"
            >
              <ChevronRight className="w-6 h-6" />
            </Button>

            {/* Carousel Viewport */}
            <div className="overflow-hidden px-14" ref={emblaRef}>
              <div className="flex">
                {filteredEventGroups.map((monthGroup) => (
                  <div key={monthGroup.monthKey} className="flex-[0_0_100%] min-w-0">
                    {/* Month Header */}
                    <div className="text-center mb-6">
                      <h3 className="text-2xl font-bold text-blue-600 flex items-center justify-center gap-2">
                        <Calendar className="w-6 h-6" />
                        {monthGroup.monthLabel}
                      </h3>
                      <p className="text-gray-500 text-sm mt-1">
                        {monthGroup.events.length} event{monthGroup.events.length !== 1 ? 's' : ''}
                      </p>
                    </div>

                    {/* Events Grid for this Month */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-4">
                      {monthGroup.events.map((event) => (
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
                            {event.type !== 'N.A.' && (
                              <div className="mt-4">
                                <Button 
                                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
                                  data-testid={`button-register-${event.id}`}
                                  onClick={() => {
                                    console.log('Register button clicked for:', event.title);
                                  }}
                                >
                                  Register Now
                                </Button>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dot Indicators */}
            {filteredEventGroups.length > 1 && (
              <div className="flex justify-center gap-2 mt-6">
                {filteredEventGroups.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => scrollTo(index)}
                    className={`w-3 h-3 rounded-full transition-all duration-200 ${
                      currentSlide === index 
                        ? 'bg-blue-600 w-6' 
                        : 'bg-gray-300 hover:bg-gray-400'
                    }`}
                    data-testid={`dot-indicator-${index}`}
                    aria-label={`Go to month ${index + 1}`}
                  />
                ))}
              </div>
            )}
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

        {/* No Events for Selection */}
        {eventsByMonth.length > 0 && filteredEventGroups.length === 0 && selectedYear && (
          <div className="text-center py-12 text-gray-500">
            <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg">No events found for this selection</p>
            <p className="text-sm mt-2">Try selecting a different month or year</p>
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
    </div>
  );
}