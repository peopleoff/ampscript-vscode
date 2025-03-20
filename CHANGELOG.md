# Change Log

All notable changes to the "ampscript" extension will be documented in this file.

## [0.7.0] - Code Formatter Support

- Added code formatter for AMPscript code blocks
- Added formatter for HTML and JavaScript in the same document
- Added format-on-save support (configurable)
- Added formatter settings for indentation size
- Proper indentation for IF/THEN/ELSE/ENDIF blocks in AMPscript
- Enhanced readability for mixed content documents

## [0.6.0] - AMPscript Syntax Highlighting Fixes

- Fixed syntax highlighting for AMPscript code inside %%[ ... ]%% blocks
- Corrected syntax highlighting for tag-based AMPscript syntax
- Improved all syntax highlighting modes with proper scoping
- Enhanced detection of variables, keywords, functions, and operators

## [0.5.0] - HTML + AMPscript Improvements

- Improved HTML syntax highlighting in .amp files
- Consolidated language handling to treat all .amp files as HTML + AMPscript
- Enhanced HTML tag recognition in all file formats
- Improved support for mixed HTML and AMPscript content

## [0.4.0] - Tag-Based AMPscript & SSJS Support

- Added support for tag-based AMPscript syntax: `<script runat="server" language="ampscript">`
- Added support for Server-Side JavaScript (SSJS) with `<script runat="server">`
- JavaScript syntax highlighting in SSJS blocks
- Support for mixed use of all syntax forms in the same file
- Added comprehensive test file with all syntax variants

## [0.3.0] - HTML + AMPscript Support

- Added support for HTML documents with embedded AMPscript
- Created new file extensions (.html.amp, .amp.html, .htmlamp) for HTML+AMPscript files
- Added AMPscript injection into regular HTML files
- Enhanced IntelliSense to work in HTML context
- Added comprehensive test template with mixed HTML and AMPscript

## [0.2.0] - Fixed Code Block Syntax

- Fixed syntax highlighting for AMPscript code blocks (`%%[` and `]%%`)
- Added proper code block delimiter support
- Improved auto-closing pair behavior for code blocks

## [0.1.0] - Initial Release

- Basic syntax highlighting for AMPscript
- Hover information for common AMPscript functions
- Support for .amp file extension