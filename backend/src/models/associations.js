import { User } from "./User.js";
import { Role } from "./Role.js";
import { Permission } from "./Permission.js";
import { Session } from "./Session.js";
import { PasswordResetToken } from "./PasswordResetToken.js";

User.belongsToMany(Role, {
  through: "user_roles",
  foreignKey: "userId",
  otherKey: "roleId"
});

Role.belongsToMany(User, {
  through: "user_roles",
  foreignKey: "roleId",
  otherKey: "userId"
});

Role.belongsToMany(Permission, {
  through: "role_permissions",
  foreignKey: "roleId",
  otherKey: "permissionId"
});

Permission.belongsToMany(Role, {
  through: "role_permissions",
  foreignKey: "permissionId",
  otherKey: "roleId"
});

User.hasMany(Session, {
  foreignKey: "userId",
  onDelete: "CASCADE"
});

Session.belongsTo(User, {
  foreignKey: "userId"
});

User.hasMany(PasswordResetToken, {
  foreignKey: "userId",
  onDelete: "CASCADE"
});

PasswordResetToken.belongsTo(User, {
  foreignKey: "userId"
});

export { User, Role, Permission, Session, PasswordResetToken };
