import { pool } from "../../config/db";

const requiredExpiredBookings = async () => {
  const now = new Date();
  const result = await pool.query(
    `SELECT * FROM bookings WHERE status = 'active'`,
  );

  for (const booking of result.rows) {
    if (new Date(booking.rent_end_date) < now) {
      await pool.query(
        `UPDATE bookings SET status = 'returned' WHERE id = $1`,
        [booking.id],
      );
      await pool.query(
        `UPDATE vehicles SET availability_status = 'available' WHERE id = $1`,
        [booking.vehicle_id],
      );
    }
  }
};

const createBooking = async (
  payload: Record<string, any>,
  currentUser: any,
) => {
  const { customer_id, vehicle_id, rent_start_date, rent_end_date } = payload;

  let customerID: number;
  if (currentUser.role === "customer") {
    customerID = currentUser.id;
  } else {
    if (!customer_id) {
      throw new Error("customer_id is required for admin booking");
    }
    customerID = Number(customer_id);
  }

  if (new Date(rent_end_date) <= new Date(rent_start_date)) {
    throw new Error("Rent end date must have to be later on start date");
  }

  const vehicleResult = await pool.query(
    `SELECT vehicle_name, daily_rent_price, availability_status 
     FROM vehicles WHERE id = $1`,
    [vehicle_id],
  );

  if (vehicleResult.rows.length === 0) {
    throw new Error("Vehicle not found");
  }

  if (vehicleResult.rows[0].availability_status !== "available") {
    throw new Error("Vehicle is not available for booking");
  }

  const days = Math.ceil(
    (new Date(rent_end_date).getTime() - new Date(rent_start_date).getTime()) /
      (1000 * 3600 * 24),
  );
  const totalPrice = days * vehicleResult.rows[0].daily_rent_price;

  const result = await pool.query(
    `INSERT INTO bookings (
       customer_id, vehicle_id, rent_start_date, rent_end_date, total_price, status
     ) 
     VALUES ($1, $2, $3, $4, $5, 'active')
     RETURNING *`,
    [customerID, vehicle_id, rent_start_date, rent_end_date, totalPrice],
  );

  await pool.query(
    `UPDATE vehicles SET availability_status = 'booked' WHERE id = $1`,
    [vehicle_id],
  );

  const data = {
    ...result.rows[0],
    vehicle: {
      vehicle_name: vehicleResult.rows[0].vehicle_name,
      daily_rent_price: vehicleResult.rows[0].daily_rent_price,
    },
  };

  return { rows: [data] };
};

const getAllBookings = async (user: any) => {
  await requiredExpiredBookings();

  if (user.role === "admin") {
    return await pool.query(`
      SELECT b.*, 
             json_build_object('name', u.name, 'email', u.email) AS customer,
             json_build_object(
               'vehicle_name',       v.vehicle_name,
               'registration_number', v.registration_number
             ) AS vehicle
      FROM bookings b
      JOIN users    u ON b.customer_id = u.id
      JOIN vehicles v ON b.vehicle_id  = v.id
    `);
  }

  return await pool.query(
    `
    SELECT b.*, 
           json_build_object(
             'vehicle_name',       v.vehicle_name,
             'registration_number', v.registration_number,
             'type',                v.type
           ) AS vehicle
    FROM bookings b
    JOIN vehicles v ON b.vehicle_id = v.id
    WHERE b.customer_id = $1
  `,
    [user.id],
  );
};

const updateBookingStatus = async (
  payload: Record<string, any>,
  bookingId: string,
  currentUser: any,
) => {
  const { status } = payload;

  const wholeOFABooking = await pool.query(
    `SELECT * FROM bookings WHERE id = $1`,
    [bookingId],
  );

  if (wholeOFABooking.rows.length === 0) {
    return wholeOFABooking;
  }

  const booking = wholeOFABooking.rows[0];

  if (currentUser.role === "customer") {
    if (booking.customer_id !== currentUser.id) {
      throw new Error("You are not authorized to update this booking");
    }

    if (status !== "cancelled") {
      throw new Error("Customers can just cancel bookings");
    }

    const now = new Date();
    if (now >= new Date(booking.rent_start_date)) {
      throw new Error("You have to only cancel before the start date");
    }

    const result = await pool.query(
      `UPDATE bookings SET status = 'cancelled' WHERE id = $1 RETURNING *`,
      [bookingId],
    );

    await pool.query(
      `UPDATE vehicles SET availability_status = 'available'
       WHERE id = $1`,
      [booking.vehicle_id],
    );

    return result;
  }

  if (currentUser.role === "admin") {
    if (status !== "returned") {
      throw new Error("Admin can just mark bookings as returned");
    }

    const result = await pool.query(
      `UPDATE bookings SET status = 'returned' WHERE id = $1 RETURNING *`,
      [bookingId],
    );

    await pool.query(
      `UPDATE vehicles SET availability_status = 'available'
       WHERE id = $1`,
      [booking.vehicle_id],
    );
    (result.rows[0] as any).vehicle = { availability_status: "available" };

    return result;
  }

  throw new Error("You are not authorized to update this booking");
};

export const bookingServices = {
  createBooking,
  getAllBookings,
  updateBookingStatus,
};
