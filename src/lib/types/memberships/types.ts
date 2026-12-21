// GET /projects/:project_id/memberships.json
export interface RedmineMembership {
  id: number;
  project: {
    id: number;
    name: string;
  };
  // A membership belongs to either a user or a group
  user?: {
    id: number;
    name: string;
  };
  group?: {
    id: number;
    name: string;
  };
  roles: {
    id: number;
    name: string;
    inherited?: boolean;
  }[];
}

export interface RedmineMembershipList {
  memberships: RedmineMembership[];
  total_count: number;
  offset: number;
  limit: number;
}

export interface RedmineMembershipCreate {
  user_id: number; // user or group ID
  role_ids: number[];
}

// GET /roles.json
export interface RedmineRole {
  id: number;
  name: string;
}
