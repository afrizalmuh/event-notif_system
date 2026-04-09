import { Response, NextFunction } from "express";
import { body, param, validationResult } from "express-validator";
import { Event } from "../models/Event";
import { sendEmail, buildEventEmailHtml } from "../services/emailService";
import { AuthRequest } from "../middleware/auth";

const formatValidationErrors = (
  errors: ReturnType<typeof validationResult>,
): Record<string, string[]> => {
  const errorMap: Record<string, string[]> = {};
  errors.array().forEach((err) => {
    const field = "path" in err ? (err.path as string) : "unknown";
    if (!errorMap[field]) errorMap[field] = [];
    errorMap[field].push(err.msg);
  });
  return errorMap;
};

export const createEventValidation = [
  body("email").isEmail().withMessage("Valid email is required"),
  body("date")
    .notEmpty()
    .withMessage("Date is required")
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("Date must be in YYYY-MM-DD format"),
  body("description").notEmpty().withMessage("Description is required").trim(),
];

export const updateEventValidation = [
  body("email").optional().isEmail().withMessage("Valid email is required"),
  body("date")
    .optional()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("Date must be in YYYY-MM-DD format"),
  body("description")
    .optional()
    .notEmpty()
    .withMessage("Description cannot be empty")
    .trim(),
];

// GET /api/events
export const getEvents = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.status(200).json(events);
  } catch (error) {
    next(error);
  }
};

// GET /api/events/:id
export const getEvent = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      res.status(404).json({ message: "Event not found" });
      return;
    }
    res.status(200).json(event);
  } catch (error) {
    next(error);
  }
};

// POST /api/events
export const createEvent = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res
        .status(400)
        .json({
          message: "Validation failed",
          errors: formatValidationErrors(errors),
        });
      return;
    }

    const { email, date, description } = req.body as {
      email: string;
      date: string;
      description: string;
    };

    const event = await Event.create({
      email,
      date: new Date(date),
      description,
    });

    // Send email — non-blocking, failure is logged but doesn't rollback
    const emailResult = await sendEmail({
      to: email,
      subject: "Hi Salam kenal",
      html: buildEventEmailHtml({ email, date, description }),
      text: `Hi Salam kenal!\n\nEvent Details:\nEmail: ${email}\nDate: ${date}\nDescription: ${description}`,
    });

    res.status(201).json({
      ...event.toObject(),
      emailSent: emailResult.success,
      emailError: emailResult.error,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/events/:id
export const updateEvent = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res
        .status(400)
        .json({
          message: "Validation failed",
          errors: formatValidationErrors(errors),
        });
      return;
    }

    const { email, date, description } = req.body as {
      email?: string;
      date?: string;
      description?: string;
    };

    const updateData: Record<string, unknown> = {};
    if (email !== undefined) updateData.email = email;
    if (date !== undefined) updateData.date = new Date(date);
    if (description !== undefined) updateData.description = description;

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true },
    );

    if (!event) {
      res.status(404).json({ message: "Event not found" });
      return;
    }

    res.status(200).json(event);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/events/:id
export const deleteEvent = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      res.status(404).json({ message: "Event not found" });
      return;
    }
    res.status(200).json({ message: "Event deleted successfully" });
  } catch (error) {
    next(error);
  }
};
