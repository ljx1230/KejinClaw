const path = require("path");

module.exports = {
	apps: [
		{
			name: "kejinclaw",
			script: "packages/mom/dist/main.js",
			cwd: __dirname,
			interpreter: "node",
			args: "--sandbox=host ./packages/mom/data",
			env_file: path.join(__dirname, ".env"),
		},
	],
};
