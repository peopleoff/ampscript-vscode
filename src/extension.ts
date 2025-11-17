import * as vscode from 'vscode';
import { formatDocument } from './formatter';

// Function documentation
const functionDocs: { [key: string]: string } = {
    'add': 'Adds two numbers.\n\nSyntax: Add(number1, number2)\n\nParameters:\n- number1: First number\n- number2: Second number\n\nReturns: The sum of number1 and number2',
    
    'concat': 'Combines two or more strings.\n\nSyntax: Concat(string1, string2, ...)\n\nParameters:\n- string1: First string\n- string2: Second string\n- ...: Additional strings\n\nReturns: A single string combining all input strings',
    
    'lookup': 'Retrieves the value from a data extension for a single column and single row.\n\nSyntax: Lookup(dataExtensionName, columnName, whereColumn, whereValue)\n\nParameters:\n- dataExtensionName: Name of the data extension\n- columnName: Name of the column to retrieve\n- whereColumn: Name of the column to match\n- whereValue: Value to match\n\nReturns: The value of the specified column',
    
    'lookuprows': 'Retrieves all rows from a data extension that match the specified criteria.\n\nSyntax: LookupRows(dataExtensionName, whereColumn, whereValue)\n\nParameters:\n- dataExtensionName: Name of the data extension\n- whereColumn: Name of the column to match\n- whereValue: Value to match\n\nReturns: A rowset containing all matching rows',
    
    'lookuporderedrows': 'Retrieves rows from a data extension that match specified criteria and orders them.\n\nSyntax: LookupOrderedRows(dataExtensionName, numberOfRows, orderColumn, ascDesc, whereColumn, whereValue)\n\nParameters:\n- dataExtensionName: Name of the data extension\n- numberOfRows: Maximum number of rows to retrieve\n- orderColumn: Column to sort by\n- ascDesc: "asc" for ascending, "desc" for descending\n- whereColumn: Name of the column to match\n- whereValue: Value to match\n\nReturns: An ordered rowset containing matching rows',
    
    'dateadd': 'Adds a specified time interval to a date.\n\nSyntax: DateAdd(date, num, unit)\n\nParameters:\n- date: Date to modify\n- num: Number of units to add (can be negative)\n- unit: Time unit (day, month, year, etc.)\n\nReturns: A date with the specified interval added',
    
    'datediff': 'Calculates the difference between two dates.\n\nSyntax: DateDiff(date1, date2, unit)\n\nParameters:\n- date1: First date\n- date2: Second date\n- unit: Unit for the result (day, month, year, etc.)\n\nReturns: The difference between date1 and date2 in the specified unit',
    
    'datepart': 'Extracts a specific part from a date.\n\nSyntax: DatePart(date, unit)\n\nParameters:\n- date: Date to extract from\n- unit: Part to extract (day, month, year, etc.)\n\nReturns: The specified part of the date',
    
    'formatdate': 'Formats a date according to the specified format.\n\nSyntax: FormatDate(date, format)\n\nParameters:\n- date: Date to format\n- format: Format string\n\nReturns: The formatted date as a string',
    
    'iff': 'Returns one of two values depending on a condition.\n\nSyntax: IIf(condition, valueIfTrue, valueIfFalse)\n\nParameters:\n- condition: Expression to evaluate\n- valueIfTrue: Value to return if condition is true\n- valueIfFalse: Value to return if condition is false\n\nReturns: Either valueIfTrue or valueIfFalse depending on condition',
    
    'contentblockbyid': 'Retrieves content from a content block using its ID.\n\nSyntax: ContentBlockByID(contentBlockID)\n\nParameters:\n- contentBlockID: The ID of the content block\n\nReturns: The content of the specified content block',
    
    'contentblockbyname': 'Retrieves content from a content block using its name.\n\nSyntax: ContentBlockByName(contentBlockName)\n\nParameters:\n- contentBlockName: The name of the content block\n\nReturns: The content of the specified content block',
    
    'httpget': 'Performs an HTTP GET request to a specified URL.\n\nSyntax: HTTPGet(url, [timeout])\n\nParameters:\n- url: The URL for the GET request\n- timeout: (Optional) Timeout in seconds\n\nReturns: The response from the HTTP request',
    
    'httppost': 'Performs an HTTP POST request to a specified URL.\n\nSyntax: HTTPPost(url, contentType, payload, [timeout])\n\nParameters:\n- url: The URL for the POST request\n- contentType: The content type of the request (e.g., "application/json")\n- payload: The data to send in the POST request\n- timeout: (Optional) Timeout in seconds\n\nReturns: The response from the HTTP request',
    
    'v': 'Retrieves a personalization string or variable value.\n\nSyntax: v(personalizationString)\n\nParameters:\n- personalizationString: Name of the personalization string\n\nReturns: The value of the personalization string',
    
    'treatascontent': 'Evaluates a string as AMPscript content.\n\nSyntax: TreatAsContent(string)\n\nParameters:\n- string: String to be evaluated as AMPscript\n\nReturns: The result of evaluating the string as AMPscript'
};

// Common personalization strings/context variables
const commonPersonalizationVars = [
    { label: '@emailaddr', detail: 'Email address of the subscriber', documentation: 'The email address of the current subscriber' },
    { label: '@firstname', detail: 'First name of the subscriber', documentation: 'The first name of the current subscriber' },
    { label: '@lastname', detail: 'Last name of the subscriber', documentation: 'The last name of the current subscriber' },
    { label: '@fullname', detail: 'Full name of the subscriber', documentation: 'The full name of the current subscriber' },
    { label: '@subscriberkey', detail: 'Unique identifier for the subscriber', documentation: 'The unique identifier for the current subscriber' }
];

// Track variables defined in the current document
class VariableTracker {
    private variables: Map<string, { type?: string, value?: string, location: vscode.Location }> = new Map();

    public clear(): void {
        this.variables.clear();
    }

    public addVariable(name: string, location: vscode.Location, type?: string, value?: string): void {
        this.variables.set(name.toLowerCase(), { type, value, location });
    }

    public getVariables(): Map<string, { type?: string, value?: string, location: vscode.Location }> {
        return this.variables;
    }

    public hasVariable(name: string): boolean {
        return this.variables.has(name.toLowerCase());
    }

    public getVariable(name: string): { type?: string, value?: string, location: vscode.Location } | undefined {
        return this.variables.get(name.toLowerCase());
    }
}

export function activate(context: vscode.ExtensionContext) {
    console.log('AMPscript extension is now active');

    // Create a variable tracker for each document
    const documentVariables = new Map<string, VariableTracker>();
    
    // Define supported languages
    const supportedLanguages = ['html-amp', 'html'];
    
    // Register format on save event
    vscode.workspace.onWillSaveTextDocument(event => {
        const config = vscode.workspace.getConfiguration('ampscript');
        const formatOnSave = config.get<boolean>('format.enable', true);
        
        if (formatOnSave && supportedLanguages.includes(event.document.languageId)) {
            event.waitUntil(
                vscode.commands.executeCommand('editor.action.formatDocument')
            );
        }
    });

    // Parse the current document for variable declarations
    function parseDocumentVariables(document: vscode.TextDocument): VariableTracker {
        const tracker = new VariableTracker();

        try {
            // Define regex for VAR and SET statements
            // Match VAR statements: VAR @var1, @var2, @var3
            const varRegex = /\bVAR\s+(@\w+(?:\s*,\s*@\w+)*)/gi;

            // Match SET statements: SET @var = value
            // Capture up to newline, ]%%, or block comment to avoid crossing boundaries
            // Using non-greedy match and stopping at common delimiters
            const setRegex = /\bSET\s+(@\w+)\s*=\s*([^\r\n]+?)(?=\s*(?:\r?\n|]%%|$))/gi;

            // Find all VAR declarations
            const text = document.getText();
            let match;

            // Find VAR statements
            while ((match = varRegex.exec(text)) !== null) {
                // Extract all variable names from the match
                const varDeclaration = match[1];
                const varNames = varDeclaration.split(',').map(n => n.trim());

                // Add each variable to the tracker
                for (const varName of varNames) {
                    if (varName.startsWith('@')) {
                        const position = document.positionAt(match.index);
                        const location = new vscode.Location(document.uri, new vscode.Position(position.line, position.character));
                        tracker.addVariable(varName, location);
                    }
                }
            }

            // Find SET statements
            while ((match = setRegex.exec(text)) !== null) {
                const varName = match[1];
                const varValue = match[2].trim();

                // Skip empty values
                if (!varValue) {
                    continue;
                }

                const position = document.positionAt(match.index);
                const location = new vscode.Location(document.uri, new vscode.Position(position.line, position.character));

                // Try to determine the type based on the value
                let type = 'unknown';

                // Check for string literals (accounting for both quote types)
                if ((varValue.startsWith('"') && varValue.endsWith('"')) ||
                    (varValue.startsWith("'") && varValue.endsWith("'"))) {
                    type = 'string';
                }
                // Check for numeric values
                else if (/^-?\d+\.?\d*$/.test(varValue)) {
                    type = 'number';
                }
                // Check for boolean values
                else if (/^(true|false)$/i.test(varValue)) {
                    type = 'boolean';
                }
                // Check for function calls
                else if (/^\w+\s*\(/.test(varValue)) {
                    type = 'function';
                }

                tracker.addVariable(varName, location, type, varValue);
            }
        } catch (error) {
            console.error('Error parsing document variables:', error);
        }

        return tracker;
    }

    // Update variables when document changes
    function updateDocumentVariables(document: vscode.TextDocument): void {
        const uri = document.uri.toString();
        const tracker = parseDocumentVariables(document);
        documentVariables.set(uri, tracker);
    }

    // Update variables on document open and save
    vscode.workspace.onDidOpenTextDocument(document => {
        if (supportedLanguages.includes(document.languageId)) {
            updateDocumentVariables(document);
        }
    }, null, context.subscriptions);

    vscode.workspace.onDidSaveTextDocument(document => {
        if (supportedLanguages.includes(document.languageId)) {
            updateDocumentVariables(document);
        }
    }, null, context.subscriptions);

    vscode.workspace.onDidChangeTextDocument(event => {
        if (supportedLanguages.includes(event.document.languageId)) {
            updateDocumentVariables(event.document);
        }
    }, null, context.subscriptions);

    // Clean up variables when document is closed to prevent memory leaks
    vscode.workspace.onDidCloseTextDocument(document => {
        const uri = document.uri.toString();
        if (documentVariables.has(uri)) {
            documentVariables.delete(uri);
        }
    }, null, context.subscriptions);

    // Register hover provider for all supported languages
    const hoverProvider = vscode.languages.registerHoverProvider(supportedLanguages, {
        provideHover(document, position, token) {
            // Get the word at the current position
            const wordRange = document.getWordRangeAtPosition(position);
            if (!wordRange) {
                return null;
            }

            // Get the word text
            const word = document.getText(wordRange);
            
            // Check if the word is a documented function
            if (functionDocs[word.toLowerCase()]) {
                return new vscode.Hover(functionDocs[word.toLowerCase()]);
            }
            
            // Check if it's a variable
            if (word.startsWith('@')) {
                const uri = document.uri.toString();
                const tracker = documentVariables.get(uri) || new VariableTracker();
                
                // Check if it's a user-defined variable
                if (tracker.hasVariable(word)) {
                    const variable = tracker.getVariable(word);
                    if (variable) {
                        let content = `**${word}**`;
                        if (variable.type) {
                            content += `\n\nType: ${variable.type}`;
                        }
                        if (variable.value) {
                            content += `\n\nInitial value: ${variable.value}`;
                        }
                        content += `\n\nDefined at line ${variable.location.range.start.line + 1}`;
                        return new vscode.Hover(content);
                    }
                }
                
                // Check if it's a common personalization variable
                const commonVar = commonPersonalizationVars.find(v => v.label.toLowerCase() === word.toLowerCase());
                if (commonVar) {
                    return new vscode.Hover(`**${commonVar.label}**\n\n${commonVar.documentation}`);
                }
            }

            return null;
        }
    });
    
    // Register completion provider for AMPscript variables
    const variableCompletionProvider = vscode.languages.registerCompletionItemProvider(
        supportedLanguages,
        {
            provideCompletionItems(document, position, token, context) {
                const linePrefix = document.lineAt(position).text.substring(0, position.character);
                
                // Check if we're typing a variable (starts with @)
                if (!linePrefix.endsWith('@') && !/@\w*$/.test(linePrefix)) {
                    return undefined;
                }
                
                const completionItems: vscode.CompletionItem[] = [];
                
                // Add user-defined variables
                const uri = document.uri.toString();
                const tracker = documentVariables.get(uri);
                
                if (tracker) {
                    tracker.getVariables().forEach((details, name) => {
                        const item = new vscode.CompletionItem(name, vscode.CompletionItemKind.Variable);
                        if (details.type) {
                            item.detail = `(${details.type}) ${name}`;
                        }
                        if (details.value) {
                            item.documentation = new vscode.MarkdownString(`Initial value: ${details.value}\n\nDefined at line ${details.location.range.start.line + 1}`);
                        }
                        completionItems.push(item);
                    });
                }
                
                // Add common personalization variables
                for (const personalizationVar of commonPersonalizationVars) {
                    const item = new vscode.CompletionItem(personalizationVar.label, vscode.CompletionItemKind.Variable);
                    item.detail = personalizationVar.detail;
                    item.documentation = personalizationVar.documentation;
                    completionItems.push(item);
                }
                
                return completionItems;
            }
        },
        '@' // Trigger completion when typing @
    );

    // Register completion provider for AMPscript functions
    const functionCompletionProvider = vscode.languages.registerCompletionItemProvider(
        supportedLanguages,
        {
            provideCompletionItems(document, position, token, context) {
                const completionItems: vscode.CompletionItem[] = [];
                
                // Add functions to completion items
                for (const funcName in functionDocs) {
                    // Extract the first line of documentation as detail
                    const docSplit = functionDocs[funcName].split('\n');
                    const firstLine = docSplit[0];
                    
                    // Extract the syntax line
                    const syntaxLine = docSplit.find(line => line.startsWith('Syntax:'))?.replace('Syntax:', '').trim() || '';
                    
                    // Create completion item
                    const item = new vscode.CompletionItem(funcName, vscode.CompletionItemKind.Function);
                    item.detail = firstLine;
                    item.documentation = new vscode.MarkdownString(functionDocs[funcName]);
                    
                    // Add function insertion text with parameters
                    if (syntaxLine) {
                        const functionNameWithParams = syntaxLine.includes('(') ? 
                            syntaxLine : 
                            `${funcName}()`;
                        
                        item.insertText = new vscode.SnippetString(
                            functionNameWithParams.replace(/\(([^)]*)\)/, (match, params) => {
                                if (!params.trim()) {
                                    return '()';
                                }
                                
                                // Convert parameters to snippet format
                                const snippetParams = params.split(',').map((param: string, index: number) => {
                                    // Remove optional parameter brackets
                                    const paramName = param.trim().replace(/[\[\]]/g, '');
                                    return `\${${index + 1}:${paramName}}`;
                                }).join(', ');
                                
                                return `(${snippetParams})`;
                            })
                        );
                    }
                    
                    completionItems.push(item);
                }
                
                return completionItems;
            }
        }
    );

    // Initialize variable trackers for already open documents
    vscode.workspace.textDocuments.forEach(document => {
        if (supportedLanguages.includes(document.languageId)) {
            updateDocumentVariables(document);
        }
    });

    // Register document formatting provider
    const documentFormatter = vscode.languages.registerDocumentFormattingEditProvider(
        supportedLanguages,
        {
            provideDocumentFormattingEdits(document, options, token) {
                return formatDocument(document, options);
            }
        }
    );

    // Register range formatting provider
    const rangeFormatter = vscode.languages.registerDocumentRangeFormattingEditProvider(
        supportedLanguages,
        {
            provideDocumentRangeFormattingEdits(document, range, options, token) {
                return formatDocument(document, options, range);
            }
        }
    );

    context.subscriptions.push(
        hoverProvider, 
        variableCompletionProvider, 
        functionCompletionProvider,
        documentFormatter,
        rangeFormatter
    );
}

export function deactivate() {}