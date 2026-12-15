const { poolPromise, sql } = require("../database/sqlConnection");

// Desktop login — PR_Validate_UserLogin
async function validateUserLogin({ username, password, companyId }) {
  const pool = await poolPromise;
  const result = await pool.request()
    .input("username",   sql.VarChar(100), username)
    .input("password",   sql.VarChar(100), password)
    .input("companyid",  sql.Int,          Number(companyId) || 1)
    .execute("PR_Validate_UserLogin");
  return result.recordset || [];
}

// Mobile login — PR_AppValidate_SecurityLogin
async function validateSecurityLogin({ username, password, companyCode }) {
  const pool = await poolPromise;
  const result = await pool.request()
    .input("UserName",    sql.NVarChar(50),  String(username))
    .input("Password",    sql.NVarChar(50),  String(password))
    .input("companycode", sql.NVarChar(100), String(companyCode))
    .execute("PR_AppValidate_SecurityLogin");
  return result.recordset || [];
}

// Gate list — PR_Get_GeneralMData_ForFrontgrid (tag=1, gtypemuid=2 for gates)
async function getGatesForLogin(companyId) {
  const pool = await poolPromise;
  const result = await pool.request()
    .input("tag",       sql.Int, 1)
    .input("companyid", sql.Int, Number(companyId))
    .input("gtypemuid", sql.Int, 2)
    .execute("PR_Get_GeneralMData_ForFrontgrid");
  return result.recordset || [];
}

// Desktop menus — PR_Get_UserMenus
async function getUserMenus(userId) {
  const pool = await poolPromise;
  const result = await pool.request()
    .input("userid", sql.Int, Number(userId))
    .execute("PR_Get_UserMenus");
  return result.recordset || [];
}

// Mobile menus — PR_GetApp_UserMenus
async function getAppUserMenus(userId) {
  const pool = await poolPromise;
  const result = await pool.request()
    .input("Userid", sql.Int, Number(userId))
    .execute("PR_GetApp_UserMenus");
  return result.recordset || [];
}

// Company lookup by shortname — PR_get_CustomerData
async function getCompanyByShortname(shortname) {
  const pool = await poolPromise;
  const result = await pool.request()
    .input("code", sql.NVarChar(50), String(shortname))
    .execute("PR_get_CustomerData");
  return result.recordset?.[0] ?? null;
}

module.exports = {
  validateUserLogin,
  validateSecurityLogin,
  getGatesForLogin,
  getUserMenus,
  getAppUserMenus,
  getCompanyByShortname,
};
