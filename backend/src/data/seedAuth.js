export const seedPermissions = [
  { name: "TRIP_READ", label: "Read trips" },
  { name: "TRIP_CREATE", label: "Create trips" },
  { name: "TRIP_UPDATE", label: "Update trips" },
  { name: "TRIP_DELETE", label: "Delete trips" },
  { name: "CHAT_USE", label: "Use real-time chat" },
  { name: "USER_MANAGE", label: "Manage users and roles" }
];

export const seedRoles = [
  {
    name: "ADMIN",
    label: "Admin",
    permissions: [
      "TRIP_READ",
      "TRIP_CREATE",
      "TRIP_UPDATE",
      "TRIP_DELETE",
      "CHAT_USE",
      "USER_MANAGE"
    ]
  },
  {
    name: "USER",
    label: "Normal user",
    permissions: ["TRIP_READ", "TRIP_CREATE", "TRIP_UPDATE", "CHAT_USE"]
  }
];

export const seedUsers = [
  {
    username: "admin",
    displayName: "Admin User",
    email: "admin@tripwise.test",
    password: "admin123",
    mfaCode: "123456",
    roles: ["ADMIN"]
  },
  {
    username: "user",
    displayName: "Normal User",
    email: "user@tripwise.test",
    password: "user123",
    mfaCode: "654321",
    roles: ["USER"]
  }
];
