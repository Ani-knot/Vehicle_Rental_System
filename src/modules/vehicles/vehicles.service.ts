import { pool } from "../../config/db";

const createVehicle = async (payload: Record<string, any>) => {
  const {
    vehicle_name,
    type,
    registration_number,
    daily_rent_price,
    availability_status,
  } = payload;

  const requirementTypes = ["car", "bike", "van", "SUV"];
  if (type && !requirementTypes.includes(type)) {
    throw new Error("Invalid vehicle type! Must be car, bike, van, or SUV.");
  }
  const validStatuses = ["available", "booked"];

  if (availability_status && !validStatuses.includes(availability_status)) {
    throw new Error(
      "Invalid availability status! Must be 'available' or 'booked'.",
    );
  }
  const status = availability_status || "available";

  const result = await pool.query(
    `INSERT INTO vehicles (vehicle_name, type, registration_number, daily_rent_price, availability_status) 
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [vehicle_name, type, registration_number, daily_rent_price, status],
  );

  return result;
};

const getAllVehicles = async () => {
  const result = await pool.query(`SELECT * FROM vehicles`);
  return result;
};

const getVehicleById = async (id: string) => {
  const result = await pool.query(`SELECT * FROM vehicles WHERE id = $1`, [id]);
  return result;
};

const updateVehicle = async (payload: Record<string, any>, id: string) => {
  const {
    vehicle_name,
    type,
    registration_number,
    daily_rent_price,
    availability_status,
  } = payload;
  const requirementAllowedTypes = ["car", "bike", "van", "SUV"];
  if (type !== undefined && !requirementAllowedTypes.includes(type)) {
    throw new Error("Invalid vehicle type!!!");
  }

  const requirementAllowedStatus = ["available", "booked"];
  if (
    availability_status !== undefined &&
    !requirementAllowedStatus.includes(availability_status)
  ) {
    throw new Error("Invalid availability status");
  }
  const result = await pool.query(
    `UPDATE vehicles 
     SET vehicle_name = $1, 
         type = $2, 
         registration_number = $3, 
         daily_rent_price = $4, 
         availability_status = $5  
     WHERE id = $6 
     RETURNING *`,
    [
      vehicle_name,
      type,
      registration_number,
      daily_rent_price,
      availability_status,
      id,
    ],
  );

  return result;
};

const deleteVehicle = async (id: string) => {
  const activeBooking = await pool.query(
    `SELECT * FROM bookings WHERE vehicle_id = $1 AND status = 'active'`,
    [id],
  );

  if (activeBooking.rowCount && activeBooking.rowCount > 0) {
    throw new Error("Cannot delete vehicle Cz this is an active booking!");
  }

  const result = await pool.query(
    `DELETE FROM vehicles WHERE id = $1 RETURNING *`,
    [id],
  );
  return result;
};

export const vehicleServices = {
  createVehicle,
  getAllVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
};
