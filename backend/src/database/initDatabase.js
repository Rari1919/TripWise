import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { sequelize } from "./sequelize.js";
import "../models/Trip.js";
import { Trip } from "../models/Trip.js";
import { User, Role, Permission } from "../models/associations.js";
import { seedTrips } from "../data/seedTrips.js";
import { seedPermissions, seedRoles, seedUsers } from "../data/seedAuth.js";
import { hashSecret } from "../utils/security.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ensureDataDirectory = () => {
  const dataDir = path.resolve(__dirname, "../../data");
  fs.mkdirSync(dataDir, { recursive: true });
};

const syncPostgresSerialSequences = async () => {
  if (sequelize.getDialect() !== "postgres") {
    return;
  }

  await sequelize.query(`
    SELECT setval(
      pg_get_serial_sequence('"trips"', 'id'),
      GREATEST(COALESCE(MAX("id"), 1), 1),
      COALESCE(MAX("id"), 0) > 0
    )
    FROM "trips";
  `);
};

const migrateLegacyAuthSchema = async () => {
  const queryInterface = sequelize.getQueryInterface();
  let usersTable;

  try {
    usersTable = await queryInterface.describeTable("users");
  } catch {
    return false;
  }

  if (!usersTable.email) {
    await queryInterface.addColumn("users", "email", {
      type: "VARCHAR(255)",
      allowNull: true
    });
  }

  if (!usersTable.passwordHash) {
    await queryInterface.addColumn("users", "passwordHash", {
      type: "VARCHAR(255)",
      allowNull: true
    });
  }

  if (!usersTable.mfaCodeHash) {
    await queryInterface.addColumn("users", "mfaCodeHash", {
      type: "VARCHAR(255)",
      allowNull: true
    });
  }

  // Assignment 3 created simple join tables; Assignment 4 needs true many-to-many
  // role/permission mappings, so rebuild only the auth join tables if they exist.
  await queryInterface.dropTable("role_permissions").catch(() => {});
  await queryInterface.dropTable("user_roles").catch(() => {});
  return true;
};

const upgradeSeededUsers = async () => {
  for (const userSeed of seedUsers) {
    const user = await User.findOne({ where: { username: userSeed.username } });
    if (!user) {
      continue;
    }

    const updates = {};
    if (!user.email) {
      updates.email = userSeed.email;
    }
    if (!user.passwordHash) {
      updates.passwordHash = await hashSecret(userSeed.password);
    }
    if (!user.mfaCodeHash) {
      updates.mfaCodeHash = await hashSecret(userSeed.mfaCode);
    }

    if (Object.keys(updates).length > 0) {
      await user.update(updates);
    }
  }
};

const ensureAuthReferenceData = async () => {
  const permissions = new Map();
  for (const permissionSeed of seedPermissions) {
    const [permission] = await Permission.findOrCreate({
      where: { name: permissionSeed.name },
      defaults: permissionSeed
    });
    await permission.update({ label: permissionSeed.label });
    permissions.set(permission.name, permission);
  }

  const roles = new Map();
  for (const roleSeed of seedRoles) {
    const [role] = await Role.findOrCreate({
      where: { name: roleSeed.name },
      defaults: {
        name: roleSeed.name,
        label: roleSeed.label
      }
    });
    await role.update({ label: roleSeed.label });
    await role.setPermissions(
      roleSeed.permissions.map((permissionName) => permissions.get(permissionName))
    );
    roles.set(role.name, role);
  }

  for (const userSeed of seedUsers) {
    const [user, created] = await User.findOrCreate({
      where: { username: userSeed.username },
      defaults: {
        username: userSeed.username,
        displayName: userSeed.displayName,
        email: userSeed.email,
        passwordHash: await hashSecret(userSeed.password),
        mfaCodeHash: await hashSecret(userSeed.mfaCode)
      }
    });

    if (!created) {
      const updates = {};
      if (!user.email) {
        updates.email = userSeed.email;
      }
      if (!user.passwordHash) {
        updates.passwordHash = await hashSecret(userSeed.password);
      }
      if (!user.mfaCodeHash) {
        updates.mfaCodeHash = await hashSecret(userSeed.mfaCode);
      }
      if (Object.keys(updates).length > 0) {
        await user.update(updates);
      }
    }

    await user.setRoles(userSeed.roles.map((roleName) => roles.get(roleName)));
  }

  const defaultRole = roles.get("USER");
  const allUsers = await User.findAll({ include: [Role] });
  for (const user of allUsers) {
    if ((user.Roles ?? []).length === 0 && defaultRole) {
      await user.setRoles([defaultRole]);
    }
  }
};

export const initializeDatabase = async ({ force = false, seed = true } = {}) => {
  ensureDataDirectory();
  if (!force) {
    const hadUsersTable = await migrateLegacyAuthSchema();
    if (seed && hadUsersTable) {
      await upgradeSeededUsers();
    }
  }

  await sequelize.sync({ force, alter: !force && process.env.NODE_ENV !== "test" });

  if (seed) {
    const count = await Trip.count();
    if (count === 0) {
      await Trip.bulkCreate(seedTrips);
    }

    await ensureAuthReferenceData();
  }

  await syncPostgresSerialSequences();
};
