/* The /api/account/* routes. api.js has already checked the session, and for a POST the origin and
 * the CSRF token. */

import {
  accountView, changePassword, confirmIdentity, connectProblem, disconnectProvider, endOtherSessions, endSession, exportAccount, renameSelf,
} from "./account.js";
import { apiError, clientIp, json } from "./http.js";
import { startUrl } from "./oauth.js";
import { sessionMark } from "./sessions.js";
import { newRecoveryCodes, startSetup, turnOff, turnOn } from "./two-factor-settings.js";

export async function readAccount(env, path, session) {
  if (path === "/api/account") return json(await accountView(env, session));
  if (path === "/api/account/export") return json({ export: await exportAccount(env, session) });
  return apiError("not found", 404);
}

/** The reply's cookie ties the round trip to this browser and this session (index.js checks both). */
function startConnect(env, session, provider) {
  const problem = connectProblem(env, session, provider);
  if (problem) return apiError(problem.error, problem.status);
  const { url, cookie } = startUrl(provider, env, "", `c${sessionMark(session)}`);
  const response = json({ url });
  response.headers.append("Set-Cookie", cookie);
  return response;
}

async function change(request, env, path, session, actor, body) {
  if (path === "/api/account/name") return renameSelf(env.DB, session, actor, body.name);
  if (path === "/api/account/confirm") return confirmIdentity(env, session, body.password, body.code, clientIp(request));
  if (path === "/api/account/password") return changePassword(env, session, actor, body.password);
  if (path === "/api/account/sessions/end-others") return endOtherSessions(env.DB, session);
  if (path === "/api/account/two-factor/setup") return startSetup(env, session);
  if (path === "/api/account/two-factor/on") return turnOn(env, session, actor, body.code);
  if (path === "/api/account/two-factor/off") return turnOff(env, session, actor);
  if (path === "/api/account/two-factor/codes") return newRecoveryCodes(env, session, actor);
  const ended = /^\/api\/account\/sessions\/([0-9a-f]{16})\/end$/.exec(path);
  if (ended) return endSession(env.DB, session, ended[1]);
  const disconnect = /^\/api\/account\/(github|google)\/disconnect$/.exec(path);
  if (disconnect) return disconnectProvider(env, session, actor, disconnect[1]);
  return { error: "not found", status: 404 };
}

export async function writeAccount(request, env, path, session, actor, body) {
  const connect = /^\/api\/account\/(github|google)\/connect$/.exec(path);
  if (connect) return startConnect(env, session, connect[1]);
  const result = await change(request, env, path, session, actor, body);
  return result.error ? apiError(result.error, result.status ?? 400) : json(result);
}
