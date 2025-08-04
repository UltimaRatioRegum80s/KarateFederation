import AdminEvents from '@/components/admin-events';

interface EventsSectionProps {
  isAdminMode?: boolean;
}

export default function EventsSection({ isAdminMode = false }: EventsSectionProps) {
  return (
    <div className="relative min-h-[600px]">
      {/* Events Content - AdminEvents handles both regular and admin calendar views */}
      <AdminEvents isAdminMode={isAdminMode} />
    </div>
  );
}