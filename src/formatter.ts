import * as vscode from 'vscode';

/**
 * Format AMPscript code with proper indentation
 * @param code AMPscript code to format
 * @param indentSize Size of indentation
 * @returns Formatted AMPscript code
 */
export function formatAMPscript(code: string, indentSize: number): string {
    try {
        const lines = code.split(/\r?\n/);
        const formattedLines: string[] = [];
        let indentLevel = 1; // Start with base indentation level of 1 for all code inside AMPscript blocks
        const indentChar = ' '.repeat(indentSize);

        // Process each line
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();

            // Handle empty lines - keep only one consecutive empty line
            if (line.length === 0) {
                // If this is not the first or last line and the previous line wasn't empty
                if (i > 0 && i < lines.length - 1 && lines[i-1].trim() !== '') {
                    formattedLines.push('');
                }
                continue;
            }

            // Check for closing blocks that should reduce indent BEFORE indenting the line
            // Handles: ENDIF, ELSE, ELSEIF, NEXT, CATCH, ENDTRY
            if (/^(?:ENDIF|ELSE|ELSEIF|NEXT|CATCH|ENDTRY)\b/i.test(line)) {
                indentLevel = Math.max(1, indentLevel - 1);
            }

            // Add the line with proper indentation
            formattedLines.push(indentChar.repeat(indentLevel) + line);

            // Check for opening blocks that should increase indent AFTER adding the line
            // Handles: IF...THEN, ELSEIF...THEN, ELSE...THEN, FOR...DO, TRY, CATCH
            const shouldIndent = (
                // IF/ELSEIF/ELSE with THEN
                (/(?:IF|ELSEIF|ELSE)\b.*\bTHEN\b/i.test(line) && !/\bENDIF\b/i.test(line)) ||
                // FOR...DO loops
                (/^\bFOR\b.*\bDO\b/i.test(line) && !/\bNEXT\b/i.test(line)) ||
                // TRY block
                (/^\bTRY\b/i.test(line) && !/\bENDTRY\b/i.test(line)) ||
                // CATCH block
                (/^\bCATCH\b/i.test(line) && !/\bENDTRY\b/i.test(line))
            );

            if (shouldIndent) {
                indentLevel++;
            }
        }

        // Remove ALL blank lines at the beginning and end for cleaner output
        while (formattedLines.length > 0 && formattedLines[0] === '') {
            formattedLines.shift();
        }

        while (formattedLines.length > 0 && formattedLines[formattedLines.length - 1] === '') {
            formattedLines.pop();
        }

        return formattedLines.join('\n');
    } catch (error) {
        console.error('AMPscript formatting error:', error);
        // Return original code if formatting fails
        return code;
    }
}

/**
 * Format JavaScript code with proper indentation
 * @param code JavaScript code to format
 * @param indentSize Size of indentation
 * @returns Formatted JavaScript code
 */
export function formatJavaScript(code: string, indentSize: number): string {
    try {
        // Simple indentation-based formatter for JavaScript
        const lines = code.split(/\r?\n/);
        const formattedLines: string[] = [];
        let indentLevel = 0;
        const indentChar = ' '.repeat(indentSize);
        let openBraces = 0;
        let closeBraces = 0;

        // Process each line
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();

            // Handle empty lines - keep only one consecutive empty line
            if (line.length === 0) {
                // If this is not the first or last line and the previous line wasn't empty
                if (i > 0 && i < lines.length - 1 && lines[i-1].trim() !== '') {
                    formattedLines.push('');
                }
                continue;
            }

            // Count opening and closing braces
            openBraces = (line.match(/{/g) || []).length;
            closeBraces = (line.match(/}/g) || []).length;

            // Adjust indent level for closing braces at start of line
            if (line.trimStart().startsWith('}')) {
                indentLevel = Math.max(0, indentLevel - 1);
            }

            // Add the line with proper indentation
            formattedLines.push(indentChar.repeat(indentLevel) + line);

            // Adjust indent level for next line
            indentLevel += openBraces - closeBraces;
            indentLevel = Math.max(0, indentLevel);
        }

        // Remove ALL blank lines at the beginning and end for cleaner output
        while (formattedLines.length > 0 && formattedLines[0] === '') {
            formattedLines.shift();
        }

        while (formattedLines.length > 0 && formattedLines[formattedLines.length - 1] === '') {
            formattedLines.pop();
        }

        return formattedLines.join('\n');
    } catch (error) {
        console.error('JavaScript formatting error:', error);
        // Return original code if formatting fails
        return code;
    }
}

/**
 * Process AMPscript and JavaScript blocks within HTML
 * @param text The entire document text
 * @param options Formatting options
 * @returns The formatted text
 */
export function formatMixedContent(text: string, options: vscode.FormattingOptions): string {
    try {
        const indentSize = options.insertSpaces ? options.tabSize : 4;
        let result = text;

        // Split into lines to handle blocks manually
        const lines = result.split('\n');
        const newLines = [...lines];

        // First pass: identify all AMPscript blocks
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();

            // Skip everything except AMPscript blocks
            if (!line.startsWith('%%[') || line.endsWith(']%%')) {
                continue;
            }

            // We found the start of an AMPscript block
            const startIndex = i;
            const openIndent = lines[i].substring(0, lines[i].indexOf('%%['));
            let blockContent = line.substring(3); // Remove opening tag
            let endIndex = -1;

            // Find the end of the block
            for (let j = i + 1; j < lines.length; j++) {
                const currentLine = lines[j];

                // If we find the end of the block
                if (currentLine.trim().endsWith(']%%')) {
                    endIndex = j;
                    // Add content up to the closing tag
                    blockContent += '\n' + currentLine.substring(0, currentLine.lastIndexOf(']%%'));
                    break;
                } else {
                    // Continue adding content
                    blockContent += '\n' + currentLine;
                }
            }

            // Skip if we didn't find the end or if this is a complex nested block
            if (endIndex === -1 || blockContent.includes('%%[') || blockContent.includes(']%%')) {
                continue;
            }

            // Format the block content
            const formattedContent = formatAMPscript(blockContent.trim(), indentSize);

            // Update the block with proper formatting
            newLines[startIndex] = `${openIndent}%%[`;

            // Add the formatted content lines
            const contentLines = formattedContent.split('\n');
            for (let j = 0; j < contentLines.length; j++) {
                if (startIndex + j + 1 < endIndex) {
                    newLines[startIndex + j + 1] = contentLines[j];
                } else {
                    // If we need additional lines, insert them
                    newLines.splice(startIndex + j + 1, 0, contentLines[j]);
                    endIndex++;
                }
            }

            // Update the closing tag - match the indentation of the opening tag
            const closeIndent = lines[endIndex].substring(0, lines[endIndex].indexOf(']%%'));
            newLines[startIndex + contentLines.length + 1] = `${openIndent}]%%`;

            // Skip ahead to continue processing after this block
            i = startIndex + contentLines.length + 1;
        }

        // Reassemble the lines
        result = newLines.join('\n');

        // Format tag-based AMPscript <script runat="server" language="ampscript"> ... </script>
        result = result.replace(/(\s*)<script\s+runat=["']server["']\s+language=["']ampscript["'][^>]*>([\s\S]*?)<\/script>/gi,
            (match, leadingWhitespace, codeBlock) => {
                // Trim leading and trailing whitespace from the code block
                const trimmedCode = codeBlock.trim();
                const formattedCode = formatAMPscript(trimmedCode, indentSize);

                // Use original indentation, but align closing tag with opening tag
                return `${leadingWhitespace}<script runat="server" language="ampscript">\n${formattedCode}\n${leadingWhitespace}</script>`;
            }
        );

        // Format SSJS blocks <script runat="server"> ... </script>
        result = result.replace(/(\s*)<script\s+runat=["']server["'](?!\s+language=["']ampscript["'])[^>]*>([\s\S]*?)<\/script>/gi,
            (match, leadingWhitespace, codeBlock) => {
                // Trim leading and trailing whitespace from the code block
                const trimmedCode = codeBlock.trim();
                const formattedCode = formatJavaScript(trimmedCode, indentSize);

                // Use original indentation, but align closing tag with opening tag
                return `${leadingWhitespace}<script runat="server">\n${formattedCode}\n${leadingWhitespace}</script>`;
            }
        );

        return result;
    } catch (error) {
        console.error('Mixed content formatting error:', error);
        // Return original text if formatting fails
        return text;
    }
}

/**
 * Format an entire document or a selected range
 * @param document The document to format
 * @param options Formatting options
 * @param range Optional range to format
 * @returns Array of text edits
 */
export function formatDocument(
    document: vscode.TextDocument,
    options: vscode.FormattingOptions,
    range?: vscode.Range
): vscode.TextEdit[] {
    try {
        // If a range is specified, only format that range
        if (range) {
            const text = document.getText(range);
            const formatted = formatMixedContent(text, options);
            return [vscode.TextEdit.replace(range, formatted)];
        }

        // Format the entire document
        const text = document.getText();
        const formatted = formatMixedContent(text, options);
        const fullRange = new vscode.Range(
            document.positionAt(0),
            document.positionAt(text.length)
        );

        return [vscode.TextEdit.replace(fullRange, formatted)];
    } catch (error) {
        console.error('AMPscript formatting error:', error);
        // Return empty array to prevent changes if formatting fails
        return [];
    }
}