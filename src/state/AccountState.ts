// Who's signed in, when accounts are on (src/features/account/): their projects are kept in their
// account as well as in this browser. Signed out, nothing changes: the editor works as it always
// has, from this browser's storage alone.

export interface AccountUser {
  email: string;
  name?: string;
  picture?: string;
  // May see the users list and ban (the Worker's ADMIN_EMAILS).
  admin?: boolean;
  // Can review other people's builds. The Worker checks this grant on every request.
  moderator?: boolean;
  // Whether they agreed to be emailed news (features, tips, articles) and deals on parts, and when:
  // absent until they've answered (src/features/account/email-consent.ts).
  emails?: {news: boolean; deals: boolean; at: number};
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
  // Why the last attempt to sync didn't work (offline, the server down, a project the account
  // wouldn't take…), until one does.
  static problem?: string;
  // How many projects the account may hold, as it last said; unknown until a sync has asked.
  static projectLimit?: number;
}
