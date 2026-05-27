import { User, Role, Permission, Session, PasswordResetToken } from "../models/associations.js";

const userInclude = [
  {
    model: Role,
    include: [Permission]
  }
];

export const sanitizeUser = (user) => {
  if (!user) {
    return null;
  }

  const plain = user.get({ plain: true });
  const roles = plain.Roles?.map((role) => role.name) ?? [];
  const permissions = [
    ...new Set(
      plain.Roles?.flatMap((role) =>
        role.Permissions.map((permission) => permission.name)
      ) ?? []
    )
  ];

  return {
    id: plain.id,
    username: plain.username,
    displayName: plain.displayName,
    email: plain.email,
    roles,
    permissions
  };
};

export const findUserByUsername = (username) =>
  User.findOne({
    where: { username },
    include: userInclude
  });

export const findUserByEmail = (email) =>
  User.findOne({
    where: { email },
    include: userInclude
  });

export const findUserById = (id) =>
  User.findByPk(id, {
    include: userInclude
  });

export const listUsers = async () => {
  const users = await User.findAll({
    include: userInclude,
    order: [["id", "ASC"]]
  });

  return users.map(sanitizeUser);
};

export const createUser = async ({ username, displayName, email, passwordHash, mfaCodeHash }) => {
  const defaultRole = await Role.findOne({ where: { name: "USER" } });
  const user = await User.create({
    username,
    displayName,
    email,
    passwordHash,
    mfaCodeHash
  });

  if (defaultRole) {
    await user.setRoles([defaultRole]);
  }

  return findUserById(user.id);
};

export const updatePassword = async (userId, passwordHash) =>
  User.update({ passwordHash }, { where: { id: userId } });

export const createSession = ({ userId, tokenHash, expiresAt, lastActivityAt }) =>
  Session.create({ userId, tokenHash, expiresAt, lastActivityAt });

export const findSessionById = (id) => Session.findByPk(id);

export const revokeSession = (id) =>
  Session.update({ revokedAt: new Date() }, { where: { id } });

export const revokeUserSessions = (userId) =>
  Session.update({ revokedAt: new Date() }, { where: { userId, revokedAt: null } });

export const touchSession = (id) =>
  Session.update({ lastActivityAt: new Date() }, { where: { id } });

export const createPasswordResetToken = ({ userId, tokenHash, expiresAt }) =>
  PasswordResetToken.create({ userId, tokenHash, expiresAt });

export const findPasswordResetToken = (tokenHash) =>
  PasswordResetToken.findOne({
    where: { tokenHash },
    include: [User]
  });

export const markPasswordResetTokenUsed = (id) =>
  PasswordResetToken.update({ usedAt: new Date() }, { where: { id } });
