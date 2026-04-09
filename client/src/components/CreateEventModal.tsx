import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, Calendar, Mail, FileText } from "lucide-react";
import { useCreateEvent } from "@/hooks/useEvents";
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

const createEventSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  description: z.string().min(1, "Description is required"),
});

type CreateEventFormValues = z.infer<typeof createEventSchema>;

interface CreateEventModalProps {
  open: boolean;
  onClose: () => void;
}

export default function CreateEventModal({
  open,
  onClose,
}: CreateEventModalProps) {
  const createEvent = useCreateEvent();

  const form = useForm<CreateEventFormValues>({
    resolver: zodResolver(createEventSchema),
    defaultValues: { email: "", date: "", description: "" },
  });

  const onSubmit = async (values: CreateEventFormValues) => {
    try {
      const result = await createEvent.mutateAsync(values);
      if (result.emailSent) {
        toast.success("Event created & email sent", {
          description: `Email notification sent to ${values.email}`,
        });
      } else {
        toast.success("Event created", {
          description: result.emailError
            ? `Event saved, but email failed: ${result.emailError}`
            : "Event saved successfully",
        });
      }
      form.reset();
      onClose();
    } catch {
      toast.error("Failed to create", {
        description: "Please try again.",
      });
    }
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
            Create
          </DialogTitle>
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
                    <Input
                      id="create-event-email"
                      placeholder="recipient@example.com"
                      type="email"
                      {...field}
                    />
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
                    <Input
                      id="create-event-date"
                      type="date"
                      placeholder="YYYY-MM-DD"
                      {...field}
                    />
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
                    <Textarea
                      id="create-event-description"
                      placeholder="Event description..."
                      rows={4}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-2">
              <Button
                id="create-event-submit"
                type="submit"
                disabled={createEvent.isPending}
                className="w-full sm:w-auto min-w-[120px]"
              >
                {createEvent.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
