import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env") });

const config = {
  connection_str: process.env.CONNECTION_STR as string,
  port: Number(process.env.PORT),
  jwtSecret: process.env.JWT_SECRET as string,
};

if (!config.jwtSecret) {
  throw new Error("JWT_SECRET is not defined");
}

export default config;
