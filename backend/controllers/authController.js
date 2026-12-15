const service = require("../services/authService");

// POST /api/auth/login — desktop login
exports.login = async (req, res, next) => {
  try {
    const { username, password, companyCode, companyId } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success:false, message:"Username and password required" });
    }
    const data = await service.loginUser({
      username, password,
      companyCode: String(companyCode || "514670"),
      companyId: Number(companyId) || 0,
    });
    res.json({ success:true, data });
  } catch(err) { next(err); }
};

// POST /api/auth/mobile-login — mobile/security login using PR_AppValidate_SecurityLogin
exports.mobileLogin = async (req, res, next) => {
  try {
    console.log("[mobileLogin] Content-Type:", req.headers["content-type"]);
    console.log("[mobileLogin] req.body:", JSON.stringify(req.body));
    const { username, password, companyCode, companyId, gateId, gateName } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ success:false, message:"Username and password required", received: req.body });
    }
    console.log("[mobileLogin] username:", username, "gateId:", gateId);
    const data = await service.loginSecurity({
      username, password,
      companyCode: String(companyCode || "514670"),
      companyId: Number(companyId) || 0,
      gateId, gateName,
    });
    res.json({ success:true, data });
  } catch(err) { next(err); }
};

// GET /api/auth/gates?companyCode=514670
exports.getGates = async (req, res, next) => {
  try {
    const companyCode = req.query.companyCode || "";
    // companyId can come from query param OR from the auth header (set by frontend api.js interceptor)
    const companyId = req.query.companyId || req.headers["companyid"] || 0;
    console.log("[getGates controller] companyCode:", companyCode, "companyId:", companyId);
    const gates = await service.getGatesForLogin(companyCode, companyId);
    console.log("[getGates controller] returning gates:", JSON.stringify(gates));
    res.json({ success:true, data:gates });
  } catch(err) { next(err); }
};

// GET /api/auth/gates-raw?companyId=1  — debug: returns raw SP recordset
exports.getGatesRaw = async (req, res, next) => {
  try {
    const { poolPromise, sql } = require("../database/sqlConnection");
    const pool = await poolPromise;
    const companyId = Number(req.query.companyId || 1);
    const result = await pool.request()
      .input("companyid", sql.Int, companyId)
      .execute("PR_Get_ValidGates_forMobileLogin");
    res.json({ rows: result.recordset, columns: result.recordset[0] ? Object.keys(result.recordset[0]) : [] });
  } catch(err) { next(err); }
};

// GET /api/auth/company?shortname=msn
exports.getCompanyByShortname = async (req, res, next) => {
  try {
    const { shortname } = req.query;
    if (!shortname?.trim()) {
      return res.status(400).json({ success:false, message:"shortname is required" });
    }
    const company = await service.getCompanyByShortname(shortname.trim());
    console.log("[getCompany] shortname:", shortname, "| resolved:", JSON.stringify(company));
    if (!company || !company.companyId) {
      return res.status(404).json({ success:false, message:"Company not found" });
    }
    res.json({ success:true, data:company });
  } catch(err) {
    console.error("[getCompany] SP error:", err.message);
    next(err);
  }
};