import { useState } from 'react';
import { Settings, Key } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import AdminEvents from '@/components/admin-events';
import CalendarSection from '@/components/calendar-section';

export default function EventsSection() {
  const [adminMode, setAdminMode] = useState(false);

  const toggleAdminMode = () => {
    setAdminMode(!adminMode);
  };

  return (
    <div className="relative">
      {/* Admin Mode Toggle */}
      <div className="fixed top-4 right-4 z-50">
        <Button
          onClick={toggleAdminMode}
          variant={adminMode ? "default" : "outline"}
          size="sm"
          className={adminMode ? "bg-orange-600 hover:bg-orange-700" : ""}
        >
          {adminMode ? <Settings className="w-4 h-4 mr-2" /> : <Key className="w-4 h-4 mr-2" />}
          {adminMode ? 'Exit Admin' : 'Admin Mode'}
        </Button>
      </div>

      {/* Events Content */}
      <AdminEvents isAdminMode={adminMode} />
      
      {/* Calendar Section with Admin Mode */}
      {adminMode && (
        <div className="mt-16">
          <CalendarSection isAdminMode={adminMode} />
        </div>
      )}
    </div>
  );
}