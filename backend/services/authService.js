const repo = require("../repositories/authRepo");
const jwt  = require("jsonwebtoken");

const JWT_SECRET  = process.env.JWT_SECRET  || "msn-gms-secret";
const JWT_EXPIRES = process.env.JWT_EXPIRES || "8h";

// ── Desktop login ─────────────────────────────────────────────
async function loginUser({ username, password, companyCode, companyId: passedCompanyId }) {
  // Look up company using PR_get_CustomerData — returns Companyid (int) for PR_Validate_UserLogin
  const companyRow = await repo.getCompanyByShortname(companyCode).catch(() => null);
  const companyUid = Number(companyRow?.Companyid ?? companyRow?.companyid ?? companyRow?.CompanyId ?? 0) || Number(passedCompanyId) || 1;
  console.log("[loginUser] companyCode:", companyCode, "companyUid:", companyUid);
  const rows = await repo.validateUserLogin({ username, password, companyId: companyUid });
  const row  = rows.find(r => r.ResponseCode === 100 || r.ResponseCode === 101 || r.userid || r.Userid);
  if (!row || (row.ResponseCode && row.ResponseCode > 101)) {
    throw Object.assign(new Error(row?.ResponseMessage || "Invalid credentials"), { status:401 });
  }
  const userId    = Number(row.userid ?? row.Userid ?? 0);
  const companyId = Number(row.companyid ?? row.Companyid ?? 0) || Number(passedCompanyId) || 1;
  const token = jwt.sign(
    { userId, companyId, loginType:"desktop" },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES }
  );
  return { token, userId, companyId, userName: row.username ?? row.UserName ?? username, loginType:"desktop" };
}

// ── Mobile login (security guard) ────────────────────────────
async function loginSecurity({ username, password, companyCode, companyId: passedCompanyId, gateId, gateName }) {
  const companyRow = await repo.getCompanyByShortname(companyCode).catch(() => null);
  const companyId  = Number(companyRow?.Companyid ?? companyRow?.companyid ?? companyRow?.CompanyId ?? 0) || Number(passedCompanyId) || 1;
  console.log("[loginSecurity] companyCode:", companyCode, "companyId:", companyId);
  const rows = await repo.validateSecurityLogin({ username, password, companyId });

  // Accept ResponseCode 100 or 101 as success
  const row = rows.find(r => r.ResponseCode === 100 || r.ResponseCode === 101);

  if (!row) {
    const msg = rows[0]?.ResponseMessage || "Invalid credentials";
    console.log("[loginSecurity] Failed for:", username, "ResponseCode:", rows[0]?.ResponseCode, "Msg:", msg);
    throw Object.assign(new Error(msg), { status:401 });
  }

  const userId = Number(row.Userid ?? row.userid ?? row.UserId ?? 0);
  // Use SP-returned companyid if available, else fall back to looked-up companyId
  const finalCompanyId = Number(row.companyid ?? row.Companyid ?? 0) || companyId;
  // Get security guard's name from SP
  const sname     = row.Sname ?? row.sname ?? row.SName ?? null;

  // If SP returned success code but no real user (bad credentials), reject
  if (!userId) {
    const msg = rows[0]?.ResponseMessage || "Invalid credentials";
    console.log("[loginSecurity] SP returned success but userId=0 for:", username);
    throw Object.assign(new Error(msg || "Invalid credentials"), { status: 401 });
  }

  console.log("[loginSecurity] Success:", username, "userId:", userId, "Sname:", sname);

  // Get mobile menus
  const menuRows = await repo.getAppUserMenus(userId);
  // Handle various column name casings from SP
  const menus = menuRows
    .filter(r => r.menuname ?? r.Menuname ?? r.MenuName ?? r.MENUNAME)
    .map(r => ({
      menumuid: r.menumuid ?? r.Menumuid ?? r.MenuMuid ?? r.MENUMUID ?? 0,
      menuname: r.menuname ?? r.Menuname ?? r.MenuName ?? r.MENUNAME ?? "",
    }))
    .filter(r => r.menuname);

  const token = jwt.sign(
    { userId, companyId: finalCompanyId, gateId: Number(gateId)||0, loginType:"mobile" },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES }
  );

  return {
    token,
    userId,
    companyId: finalCompanyId,
    userName:     sname || username,
    securityCode: username,  // SCode used to log in (e.g. "S002") — used for photo lookup
    gateId:    Number(gateId) || 0,
    gateName:  gateName || "",
    loginType: "mobile",
    menus,
  };
}

// ── Gate list ─────────────────────────────────────────────────
async function getGatesForLogin(companyCode, companyId) {
  let resolvedId = Number(companyId) || 0;

  // If a valid numeric companyId was passed directly, use it
  if (!resolvedId) {
    // Try treating companyCode itself as a numeric id
    const asNum = Number(companyCode);
    if (asNum > 0) {
      resolvedId = asNum;
    } else {
      // Fall back to SP lookup by shortname
      const info = await getCompanyByShortname(companyCode);
      resolvedId = info?.companyId || 0;
    }
  }

  if (!resolvedId) return [];
  const rows = await repo.getGatesForLogin(resolvedId);
  console.log("[getGatesForLogin] companyId:", resolvedId, "row count:", rows.length, "sample:", JSON.stringify(rows[0]));
  return rows
    .filter(r => (r.uid ?? r.Uid ?? r.gname ?? r.GName))
    .map(r => ({
      id:   String(r.uid   ?? r.Uid   ?? r.GateId ?? r.gateid ?? ""),
      name: r.gname ?? r.GName ?? r.GateName ?? r.gatename ?? "",
      code: r.gcode ?? r.GCode ?? r.GateCode ?? r.gatecode ?? "",
    }));
}

async function getUserMenus(userId) {
  return repo.getUserMenus(userId);
}

// ── Company lookup by shortname — PRW_GetDBDetails @cname ─────
// SP returns: ServerName, UserName, PassCode, DBName, CustomerName, Url, UID
async function getCompanyByShortname(shortname) {
  const row = await repo.getCompanyByShortname(shortname);
  console.log("[getCompanyByShortname] shortname:", shortname, "row keys:", row ? Object.keys(row) : "null", "row:", JSON.stringify(row));
  if (!row) return null;
  const companyId   = Number(row.Companyid ?? row.companyid ?? row.CompanyId ?? row.UID ?? row.uid ?? row.Uid ?? row.id ?? row.Id ?? 0);
  const companyName = String(row.CustomerName ?? shortname);
  // SP now returns CustomerCode (e.g. KRGSolor, omtex, krg) as the login companyCode
  const companyCode = String(
    row.CustomerCode ?? row.customercode ?? row.CustomerCode ??
    row.CompanyCode  ?? row.companycode  ?? ""
  );
  if (!companyId) return null;
  return {
    companyCode,
    companyId,
    companyName,
    dbServer: row.ServerName ?? "",
    dbUser:   row.UserName   ?? "",
    dbName:   row.DBName     ?? "",
    apiUrl:   row.Url        ?? "",
  };
}

module.exports = { loginUser, loginSecurity, getGatesForLogin, getUserMenus, getCompanyByShortname };