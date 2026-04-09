import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  Loader2,
  Trash2,
  Save,
  Calendar,
  Mail,
  FileText,
  Clock,
} from "lucide-react";
import { IEvent } from "@/types";
import { useUpdateEvent, useDeleteEvent } from "@/hooks/useEvents";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const updateEventSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  description: z.string().min(1, "Description is required"),
});

type UpdateEventFormValues = z.infer<typeof updateEventSchema>;

interface EventDetailModalProps {
  event: IEvent | null;
  open: boolean;
  onClose: () => void;
}

export default function EventDetailModal({
  event,
  open,
  onClose,
}: EventDetailModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const updateEvent = useUpdateEvent();
  const deleteEvent = useDeleteEvent();

  const eventDate = event?.date ? event.date.split("T")[0] : "";

  const form = useForm<UpdateEventFormValues>({
    resolver: zodResolver(updateEventSchema),
    values: {
      email: event?.email ?? "",
      date: eventDate,
      description: event?.description ?? "",
    },
  });

  const onSubmit = async (values: UpdateEventFormValues) => {
    if (!event) return;
    try {
      await updateEvent.mutateAsync({ id: event._id, payload: values });
      toast.success("Event updated successfully");
      onClose();
    } catch {
      toast.error("Failed to update event");
    }
  };

  const handleDelete = async () => {
    if (!event) return;
    setIsDeleting(true);
    try {
      await deleteEvent.mutateAsync(event._id);
      toast.success("Event deleted successfully", { duration: 1000 });
      onClose();
    } catch {
      toast.error("Failed to delete event");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
            Event Details
          </DialogTitle>
          {event && (
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <Clock className="w-3 h-3" />
              Created {new Date(event.createdAt).toLocaleDateString()}
            </p>
          )}
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-primary" />
                    Email
                  </FormLabel>
                  <FormControl>
                    <Input id="edit-event-email" type="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-primary" />
                    Date
                  </FormLabel>
                  <FormControl>
                    <Input id="edit-event-date" type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-primary" />
                    Description
                  </FormLabel>
                  <FormControl>
                    <Textarea id="edit-event-description" rows={4} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-2 gap-2 flex-row justify-between sm:justify-between">
              <Button
                id="delete-event-btn"
                type="button"
                variant="destructive"
                size="sm"
                disabled={isDeleting || updateEvent.isPending}
                onClick={handleDelete}
              >
                {isDeleting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                    Delete
                  </>
                )}
              </Button>

              <Button
                id="update-event-btn"
                type="submit"
                disabled={updateEvent.isPending || isDeleting}
                className="min-w-[110px]"
              >
                {updateEvent.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-3.5 w-3.5 mr-1.5" />
                    Update
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
