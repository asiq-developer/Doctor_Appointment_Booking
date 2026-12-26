import bcrypt from "bcrypt";
import adminModel from "../models/adminModel.js";

const createAdmin = async () => {
  try {
    const adminExists = await adminModel.findOne({
      email: process.env.ADMIN_EMAIL,
    });

    if (adminExists) {
      console.log("Admin already exists");
      return;
    }

    const hashedPassword = await bcrypt.hash(
      process.env.ADMIN_PASSWORD,
      10
    );

    await adminModel.create({
      name: "Admin",
      email: process.env.ADMIN_EMAIL,
      password: hashedPassword,
    });

    console.log("Admin created successfully");
  } catch (error) {
    console.log(error);
  }
};

export default createAdmin;