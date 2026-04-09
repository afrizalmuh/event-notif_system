import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar,
  dateFnsLocalizer,
  Event as CalendarEvent,
} from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import { enUS } from "date-fns/locale";
import { toast } from "sonner";
import { Plus, LogOut, Zap, Loader2, CalendarDays } from "lucide-react";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { useEvents } from "@/hooks/useEvents";
import { useLogout } from "@/hooks/useAuth";
import { IEvent } from "@/types";
import { Button } from "@/components/ui/button";
import CreateEventModal from "@/components/CreateEventModal";
import EventDetailModal from "@/components/EventDetailModal";

const locales = { "en-US": enUS };

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 0 }),
  getDay,
  locales,
});

interface CalendarEventWithResource extends CalendarEvent {
  resource: IEvent;
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<IEvent | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const { data: events, isLoading, isError } = useEvents();
  const logout = useLogout();

  const user = useMemo(() => {
    const stored = localStorage.getItem("user");
    return stored ? (JSON.parse(stored) as { email: string }) : null;
  }, []);

  const calendarEvents = useMemo<CalendarEventWithResource[]>(() => {
    if (!events) return [];
    return events.map((event) => {
      const dateStr = event.date.split("T")[0];
      const [year, month, day] = dateStr.split("-").map(Number);
      const start = new Date(year, month - 1, day);
      const end = new Date(year, month - 1, day);
      return {
        title: event.email,
        start,
        end,
        allDay: true,
        resource: event,
      };
    });
  }, [events]);

  const handleLogout = async () => {
    try {
      await logout.mutateAsync();
      toast.success("Logged out successfully");
      navigate("/login", { replace: true });
    } catch {
      // Token already cleared by hook
      navigate("/login", { replace: true });
    }
  };

  const handleEventClick = (event: CalendarEventWithResource) => {
    setSelectedEvent(event.resource);
    setDetailOpen(true);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border/50 bg-card/80 backdrop-blur-xl">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/30">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="font-semibold text-sm text-foreground leading-none">
                Event Notif System
              </h1>
              {user && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  {user.email}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              id="logout-btn"
              variant="outline"
              size="sm"
              onClick={handleLogout}
              disabled={logout.isPending}
              className="gap-2"
            >
              {logout.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-[1400px] mx-auto w-full px-4 sm:px-6 py-6">
        {/* Stats bar */}
        <div className="flex justify-between gap-2 mb-6">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-card border border-border/50 text-sm">
            <CalendarDays className="w-4 h-4 text-primary" />
            <span className="text-muted-foreground">
              {isLoading
                ? "—"
                : `${events?.length ?? 0} event${events?.length !== 1 ? "s" : ""}`}
            </span>
          </div>

          <Button
            id="create-event-btn"
            onClick={() => setCreateOpen(true)}
            size="sm"
            className="gap-2 shadow-lg shadow-primary/20"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Create</span>
          </Button>
        </div>

        {/* Calendar */}
        <div className="rounded-xl border border-border/50 overflow-hidden bg-card/40 p-4 sm:p-6 shadow-xl shadow-black/20">
          {isError && (
            <div className="text-center py-12 text-destructive">
              <p className="text-sm">Failed to load events. Please refresh.</p>
            </div>
          )}

          {isLoading && (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          )}

          {!isLoading && !isError && (
            <Calendar
              localizer={localizer}
              events={calendarEvents}
              startAccessor="start"
              endAccessor="end"
              style={{ height: 620 }}
              onSelectEvent={(event) =>
                handleEventClick(event as CalendarEventWithResource)
              }
              views={["month", "week", "agenda"]}
              defaultView="month"
              popup
              tooltipAccessor={(event) =>
                `${(event as CalendarEventWithResource).resource.email} — ${(event as CalendarEventWithResource).resource.description}`
              }
            />
          )}
        </div>
      </main>

      {/* Modals */}
      <CreateEventModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
      <EventDetailModal
        event={selectedEvent}
        open={detailOpen}
        onClose={() => {
          setDetailOpen(false);
          setSelectedEvent(null);
        }}
      />
    </div>
  );
}
