import Joi from "joi";

export const createShipmentSchema = Joi.object({
  origin: Joi.string().min(2).required(),
  destination: Joi.string().min(2).required()
});

export const updateStatusSchema = Joi.object({
  status: Joi.string()
    .valid("CREATED", "IN_TRANSIT", "DELIVERED", "CANCELLED")
    .required(),
  location: Joi.string().required(),
  note: Joi.string().allow("").optional()
});