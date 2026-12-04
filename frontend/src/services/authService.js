import api from "./api";

export const loginUser            = (body)        => api.post("/auth/login",        body).then(r => r.data);
export const loginSecurity        = (body)        => api.post("/auth/mobile-login", body).then(r => r.data);
export const getGates             = (companyCode, companyId) => {
  const params = new URLSearchParams({ companyCode });
  if (companyId) params.set("companyId", companyId);
  return api.get(`/auth/gates?${params}`).then(r => r.data);
};
export const getCompanyByShortname = (shortname)  => api.get(`/auth/company?shortname=${encodeURIComponent(shortname)}`).then(r => r.data);