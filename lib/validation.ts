import * as yup from "yup";

const optionalInt = yup
  .number()
  .transform((val, orig) =>
    orig === "" || orig === null || orig === undefined ? undefined : val
  )
  .typeError("Must be a valid number")
  .integer("Must be a whole number")
  .optional();

export const heroStatSchema = yup.object({
  label: yup.string().trim().required("Label is required"),
  value: yup
    .number()
    .transform((val, orig) =>
      orig === "" || orig === null || orig === undefined ? NaN : val
    )
    .typeError("Numeric value is required")
    .integer("Numeric value must be a whole number")
    .required("Numeric value is required"),
  icon_name: yup.string().trim().required("Please select an icon"),
  display_order: optionalInt,
});

export const serviceSchema = yup.object({
  title: yup.string().trim().required("Title is required"),
  description: yup.string().trim().required("Description is required"),
  icon_name: yup.string().trim().required("Please select an icon"),
  display_order: optionalInt,
});

export const projectSchema = yup.object({
  title: yup.string().trim().required("Project title is required"),
  category: yup.string().trim().required("Category is required"),
  description: yup.string().trim().required("Description is required"),
});

export const courseSchema = yup.object({
  title: yup.string().trim().required("Course title is required"),
  description: yup.string().trim().required("Description is required"),
  duration: yup.string().trim().required("Duration is required"),
  level: yup.string().trim().required("Please select a difficulty level"),
});

export const blogSchema = yup.object({
  title: yup.string().trim().required("Title is required"),
  excerpt: yup.string().trim().required("Excerpt is required"),
  author_name: yup.string().trim().required("Author name is required"),
  author_role: yup.string().trim().required("Author role is required"),
});

export const teamMemberSchema = yup.object({
  name: yup.string().trim().required("Full name is required"),
  role: yup.string().trim().required("Role / Title is required"),
});

// Maximum lengths match the database columns.
export const courseInquirySchema = yup.object({
  name: yup
    .string()
    .trim()
    .required("Full name is required")
    .max(120, "Name must be 120 characters or fewer"),
  email: yup
    .string()
    .trim()
    .required("Email address is required")
    .email("Enter a valid email address")
    .max(180, "Email must be 180 characters or fewer"),
  phone: yup
    .string()
    .trim()
    .required("Phone number is required")
    .min(7, "Phone number must be at least 7 characters")
    .max(60, "Phone number must be 60 characters or fewer"),
});

export const contactFormSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required("Name is required")
    .max(120, "Name must be 120 characters or fewer"),
  email: yup
    .string()
    .trim()
    .required("Email is required")
    .email("Enter a valid email address")
    .max(180, "Email must be 180 characters or fewer"),
  subject: yup
    .string()
    .trim()
    .required("Subject is required")
    .max(220, "Subject must be 220 characters or fewer"),
  message: yup
    .string()
    .trim()
    .required("Message is required")
    .min(5, "Message must be at least 5 characters")
    .max(5000, "Message must be 5000 characters or fewer"),
});

export const adminLoginSchema = yup.object({
  email: yup
    .string()
    .trim()
    .required("Admin email is required")
    .email("Enter a valid email address"),
  password: yup.string().required("Password is required"),
});

export const adminSetupSchema = yup.object({
  email: yup
    .string()
    .trim()
    .required("Admin email is required")
    .email("Enter a valid email address"),
  password: yup
    .string()
    .required("Password is required")
    .min(6, "Password must be at least 6 characters"),
  confirmPassword: yup
    .string()
    .required("Confirm password is required")
    .oneOf([yup.ref("password")], "Passwords do not match"),
});

export async function validateWithSchema(
  schema: yup.ObjectSchema<yup.AnyObject>,
  values: unknown
): Promise<Record<string, string> | null> {
  try {
    await schema.validate(values, { abortEarly: false });
    return null;
  } catch (err) {
    if (err instanceof yup.ValidationError) {
      const fieldErrors: Record<string, string> = {};
      for (const inner of err.inner) {
        if (inner.path && !fieldErrors[inner.path]) {
          fieldErrors[inner.path] = inner.message;
        }
      }
      if (err.path && !fieldErrors[err.path]) {
        fieldErrors[err.path] = err.message;
      }
      return fieldErrors;
    }
    throw err;
  }
}
