## Create the app beside these notes

The current folder contains your learning material. Keep the app in a separate child folder named `studiodesk`. Run the following command from this workspace, then choose that project name in the prompts.

```powershell
npx create-payload-app@latest
```

Choose a **blank** starter and **Postgres** if the CLI offers these options. The exact prompts can change. Follow the generated README for the selected starter. Do not generate the app inside `_docs`.

Use the [installation requirements](https://payloadcms.com/docs/getting-started/installation) for the version being installed. Node and Next compatibility ranges change. This course deliberately follows the generated app's compatible dependency set rather than prescribing an old version number. Keep your package lockfile.

## Connect a development database

You need a running Postgres database, locally or from a hosted provider. Create a development database named `studiodesk_dev`. Copy its connection string into the generated environment file. Hosted connections may require provider-specific TLS parameters.

```dotenv
# studiodesk/.env — examples only; put your own values here
DATABASE_URL=postgresql://app_user:your_password@localhost:5432/studiodesk_dev
PAYLOAD_SECRET=replace-with-a-long-random-secret
APP_URL=http://localhost:3000
```

`APP_URL` is our own environment variable. It only takes effect when assigned to `serverURL` in the config. Your starter might use another variable name. Pick one naming scheme and use it consistently. Never put the database URL or Payload secret in browser-exposed variables.

## Start the development server

Use the package manager selected by the generator. Examples below use pnpm. If the generator already installed dependencies, you do not need to install them again.

```powershell
cd studiodesk
pnpm install
pnpm dev
```

Open `http://localhost:3000/admin`. For the untouched blank starter, follow its first-user setup. That starter user is for the early lessons. The final protected Users collection uses a trusted bootstrap script in chapter 16; do that on a fresh learning database when switching to the reference core.

## Build it

1. Generate the app and save the dependency lockfile.
2. Connect only the development database.
3. Start the server and sign in to the generated Admin Panel.
4. Record the installed Payload version from your package manifest in your project notes.

## Check your work

The terminal reports a running server. You can refresh the Admin Panel and remain signed in. The database contains the starter's user record. No secrets appear in a Git commit.

## If you get stuck

Connection refused usually means the database host or port is wrong, or Postgres is stopped. Authentication failed usually means the database username or password is wrong. A package engine error means your Node version does not meet the installed release's requirements. Solve these before editing collection code.
