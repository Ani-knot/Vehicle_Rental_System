import { pool } from "../../config/db";

const getAllUsers = async () => {
  const result = await pool.query(
    `SELECT id, name, email, phone, role FROM users`,
  );
  return result;
};

const updateUser = async (
  payload: Record<string, unknown>,
  currentUser: any,
  id: string,
) => {
  const { name, email, phone, role } = payload;

  if (currentUser.role !== "admin" && currentUser.id !== parseInt(id)) {
    throw new Error("You are not authorized to update this profile");
  }

  const Role = currentUser.role === "admin" ? role : currentUser.role;

  const result = await pool.query(
    `UPDATE users SET name = $1 , email = $2, phone = $3 , role = $4 WHERE id = $5 RETURNING id, name, email, phone, role`,
    [name, email, phone, Role, id],
  );
  return result;
};

const deleteUser = async (id: string) => {
  const activeBookings = await pool.query(
    `SELECT * FROM bookings WHERE customer_id = $1 AND status = 'active'`,
    [id],
  );

  if (activeBookings.rowCount && activeBookings.rowCount > 0) {
    throw new Error("Cannot delete user with active bookings");
  }

  const result = await pool.query(`DELETE FROM users WHERE id = $1`, [id]);
  return result;
};

export const userServices = {
  getAllUsers,
  updateUser,
  deleteUser,
};
