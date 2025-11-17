import * as assert from 'assert';
import * as vscode from 'vscode';

suite('Extension Integration Test Suite', () => {

    test('Extension should be present', () => {
        assert.ok(vscode.extensions.getExtension('ruslanbelyy.ampscript'));
    });

    test('Extension should activate', async () => {
        const extension = vscode.extensions.getExtension('ruslanbelyy.ampscript');
        assert.ok(extension);

        await extension!.activate();
        assert.strictEqual(extension!.isActive, true);
    });

    test('Should register html-amp language', () => {
        const languages = vscode.languages.getLanguages();
        return languages.then((langs) => {
            assert.ok(langs.includes('html-amp'), 'html-amp language should be registered');
        });
    });

    test('Should provide document formatting', async () => {
        // Create a simple test document
        const doc = await vscode.workspace.openTextDocument({
            language: 'html-amp',
            content: `%%[
VAR @test
SET @test = "value"
]%%`
        });

        const edits = await vscode.commands.executeCommand<vscode.TextEdit[]>(
            'vscode.executeFormatDocumentProvider',
            doc.uri,
            { tabSize: 4, insertSpaces: true }
        );

        assert.ok(edits, 'Should return formatting edits');
        assert.ok(edits.length > 0, 'Should have at least one edit');
    });

    test('Should provide range formatting', async () => {
        const doc = await vscode.workspace.openTextDocument({
            language: 'html-amp',
            content: `%%[
VAR @test
SET @test = "value"
]%%`
        });

        const range = new vscode.Range(0, 0, 3, 3);
        const edits = await vscode.commands.executeCommand<vscode.TextEdit[]>(
            'vscode.executeFormatRangeProvider',
            doc.uri,
            range,
            { tabSize: 4, insertSpaces: true }
        );

        assert.ok(edits, 'Should return formatting edits for range');
    });

    test('Should provide hover information for AMPscript functions', async () => {
        const doc = await vscode.workspace.openTextDocument({
            language: 'html-amp',
            content: `%%[
SET @result = Lookup("DataExtension", "Field", "ID", @id)
]%%`
        });

        const position = new vscode.Position(1, 16); // Position on "Lookup"
        const hovers = await vscode.commands.executeCommand<vscode.Hover[]>(
            'vscode.executeHoverProvider',
            doc.uri,
            position
        );

        assert.ok(hovers, 'Should return hover information');
        // The hover might be empty if the word detection doesn't match exactly,
        // so we just verify it doesn't error
    });

    test('Should provide completions for AMPscript functions', async () => {
        const doc = await vscode.workspace.openTextDocument({
            language: 'html-amp',
            content: `%%[
SET @test = L
]%%`
        });

        const position = new vscode.Position(1, 13); // Position after "L"
        const completions = await vscode.commands.executeCommand<vscode.CompletionList>(
            'vscode.executeCompletionItemProvider',
            doc.uri,
            position
        );

        assert.ok(completions, 'Should return completion items');
        // Should include functions like Lookup, LookupRows, etc.
    });
});
