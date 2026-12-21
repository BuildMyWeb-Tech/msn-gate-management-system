export const ID_TYPES = ["Aadhar", "PAN", "Driving License", "Others"];

export const sanitizeIdNumber = (type, value) => {
  if (type === "Aadhar")          return value.replace(/\D/g, "").slice(0, 12);
  if (type === "PAN")             return value.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 10);
  if (type === "Driving License") return value.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 16);
  return value.slice(0, 25);
};

export const idNumberRequired = type => Boolean(type) && type !== "Others";

// Length/format error for a non-empty number; null when valid or empty
export const validateIdLength = (type, n) => {
  if (!type || !n) return null;
  if (type === "Aadhar" && !/^\d{12}$/.test(n))
    return "Aadhar must be exactly 12 digits";
  if (type === "PAN" && !/^[A-Z]{5}\d{4}[A-Z]$/i.test(n))
    return "PAN must be 10 characters in the format ABCDE1234F";
  if (type === "Driving License" && !/^[A-Za-z0-9]{15,16}$/.test(n))
    return "Driving License number must be 15 or 16 letters/digits";
  if (type === "Others" && n.length > 25)
    return "ID number must be max 25 characters";
  return null;
};
