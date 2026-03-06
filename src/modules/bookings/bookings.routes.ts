import express from "express";
import auth from "../../middleware/auth";
import { Roles } from "../auth/auth.constant";
import { bookingControllers } from "./bookings.controller";

const router = express.Router();

router.post(
  "/",
  auth(Roles.admin, Roles.customer),
  bookingControllers.createBooking,
);
router.get(
  "/",
  auth(Roles.admin, Roles.customer),
  bookingControllers.getAllBookings,
);
router.put(
  "/:bookingId",
  auth(Roles.admin, Roles.customer),
  bookingControllers.updateBooking,
);

export const bookingRoutes = router;
