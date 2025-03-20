# AMPscript Extension for VS Code

This extension provides syntax highlighting, IntelliSense, and hover information for Salesforce Marketing Cloud AMPscript in Visual Studio Code.

## Features

- Complete syntax highlighting for:
  - All AMPscript files (.amp) with full HTML support
  - Mixed HTML with AMPscript content (.html.amp, .amp.html, .htmlamp)
  - AMPscript embedded in regular HTML files
  - Full HTML tag highlighting in all file formats
- Support for all AMPscript syntax formats:
  - Traditional code block syntax: `%%[ ... ]%%` 
  - Inline evaluation syntax: `%%=...=%%`
  - Tag-based syntax: `<script runat="server" language="ampscript">...</script>`
- Support for Server-Side JavaScript (SSJS) syntax highlighting with `<script runat="server">...</script>`
- Code formatting for mixed content:
  - Format AMPscript code blocks with proper indentation
  - Format HTML markup in .amp files
  - Format JavaScript in SSJS blocks
  - Format-on-save support (configurable)
- Hover information for AMPscript functions and variables
- IntelliSense and autocomplete for:
  - AMPscript functions with parameter snippets
  - User-defined variables (automatically detected in the current file)
  - Common personalization variables
- Variable tracking with type inference

## Installation

### Local Installation (Development)

1. Clone this repository
2. Run `npm install` in the terminal
3. Run `npm run compile` to compile the TypeScript
4. Press F5 to launch a new VS Code window with the extension loaded

### From VSIX file

1. Build the VSIX package with `vsce package`
2. Install in VS Code using the "Install from VSIX..." command in the Extensions view

## Usage

- Create or open files with the `.amp` extension
- Syntax highlighting will automatically be applied
- Hover over AMPscript functions to see information about them
- Press Alt+Shift+F (or Cmd+Shift+F on Mac) to format the code
- Configure format settings in VS Code preferences:
  - Enable/disable format on save: `ampscript.format.enable`
  - Set indentation size: `ampscript.format.indentSize`

## Extending the Function Documentation

To add more function documentation, edit the `functionDocs` object in `src/extension.ts`:

```typescript
const functionDocs: { [key: string]: string } = {
    'functionname': 'Documentation for the function...',
    // Add more functions here
};
```

## Adding More AMPscript Functions

To add more AMPscript functions to the syntax highlighting, edit the `functions` pattern in `syntaxes/ampscript.tmLanguage.json`.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT