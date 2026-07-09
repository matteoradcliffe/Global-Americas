import fs from "fs";
import path from "path";
import { Command } from "commander";
import chalk from "chalk";

// Create a new Command object to allow us to easily read the console args
const command = new Command();

// Parse the args string
command.parse(process.argv);

// The requested name of the new component
const name = command.args[0];

// OPTIONAL: the requested directory to create the new component in
const customDirectory = command.args[1];

// Check if a component name was provided
if (!name) {
  console.error("Please provide a component name.");
  process.exit(1);
}

// Determine the base directory the component should be created in under "/src"
// If the user does not specify a custom directory, it will just be located inside the "/src" directory
const baseDirectory = customDirectory
  ? path.join("src", customDirectory)
  : "src";

// Get the current directory of the package.json file
const currentDirectory = process.cwd();

// Get the directory the new component is going to be created at
const componentFolder = path.join(currentDirectory, baseDirectory, name);

// Check if the component folder already exists and if so exit the process
if (fs.existsSync(componentFolder)) {
  console.error(chalk.red(`Component "${name}" already exists.`));
  process.exit(1);
}

if (name.charAt(0) === name.charAt(0).toLowerCase()) {
  console.error(
    chalk.red("Component name must start with an uppercase letter"),
  );
  process.exit(1);
}
// Create the new folder for the component
try {
  fs.mkdirSync(componentFolder);
} catch (e) {
  // If the folder requested does not exist, throw up an error message and exit the process
  console.error(
    chalk.red(`The folder you specified "${customDirectory}" was not found.`),
  );
  process.exit(1);
}

// Create a new TypeScript and SCSS file inside the component folder
const componentFileName = `${name}.tsx`;
const stylesheetFileName = `${name}.scss`;

// Prefill the new component file with an exported function and an import for the stylesheet
fs.writeFileSync(
  path.join(componentFolder, componentFileName),
  `import './${stylesheetFileName}';
import {Box} from '@mui/material';

export default function ${name} () {
  return <Box className="${name}"></Box>
}`,
);

// Prefill the new stylesheet file with a base class
fs.writeFileSync(
  path.join(componentFolder, stylesheetFileName),
  `.${name} {
  
}`,
);

// Notify the user that the component was created successfully
console.log(
  chalk.green(
    `Component "${name}" created at ${path.join(baseDirectory, name)}.`,
  ),
);
