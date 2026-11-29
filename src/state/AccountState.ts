// Who's signed in, when accounts are on (src/features/account/): their projects are kept in their
// account as well as in this browser. Signed out, nothing changes: the editor works as it always
// has, from this browser's storage alone.

export interface AccountUser {
  email: string;
  name?: string;
  picture?: string;
  // May see the users list and ban (the Worker's ADMIN_EMAILS).
  admin?: boolean;
}

// "checking": signed in last time, and the account is being asked whether that still holds.
export type AccountStatus = "signed-out" | "checking" | "signed-in";

export class AccountState {
  static status: AccountStatus = "signed-out";
  static user?: AccountUser;
  // Sending or fetching projects right now.
  static syncing = false;
  // When the account last heard every change, in ms since the epoch.
  static syncedAt?: number;
  // Why the last attempt to sync didn't work (offline, the server down…), until one does.
  static problem?: string;
}
