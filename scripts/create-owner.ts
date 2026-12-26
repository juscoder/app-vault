import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function main() {
  const email = "lokitodev@gmail.com";
  const password = process.env.AUTH_BOOTSTRAP_PASSWORD;

  if (!process.env.DATABASE_URL) {
    throw new Error("Falta DATABASE_URL en .env.local.");
  }

  if (!password || password.length < 12 || password.length > 128) {
    throw new Error("Define AUTH_BOOTSTRAP_PASSWORD en .env.local con entre 12 y 128 caracteres.");
  }

  process.env.AUTH_BOOTSTRAP = "true";

  const [{ auth }, { db }, { user }] = await Promise.all([
    import("../src/lib/auth"),
    import("../src/db"),
    import("../src/db/auth-schema"),
  ]);

  const existingUsers = await db.select({ id: user.id }).from(user).limit(1);

  if (existingUsers.length > 0) {
    throw new Error("Ya existe una cuenta. El bootstrap inicial solo se puede ejecutar una vez.");
  }

  const result = await auth.api.signUpEmail({
    body: {
      name: "AppVault",
      email,
      password,
    },
  });

  if (!result.user) {
    throw new Error("Better Auth no devolvió el usuario creado.");
  }

  console.log(`Cuenta inicial creada para ${email}. El registro público permanece desactivado.`);
}

main().catch((error: unknown) => {
  console.error("No se pudo crear la cuenta inicial:", error);
  process.exitCode = 1;
});
