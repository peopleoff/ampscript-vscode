import * as assert from 'assert';
import { formatAMPscript, formatJavaScript } from '../../formatter';

suite('Formatter Test Suite', () => {

    suite('formatAMPscript', () => {

        test('should format simple IF/THEN/ENDIF block', () => {
            const input = `VAR @test
SET @test = "value"
IF @test == "value" THEN
OUTPUT("Match")
ENDIF`;

            const expected = `    VAR @test
    SET @test = "value"
    IF @test == "value" THEN
        OUTPUT("Match")
    ENDIF`;

            const result = formatAMPscript(input, 4);
            assert.strictEqual(result, expected);
        });

        test('should format nested IF/THEN blocks', () => {
            const input = `IF @condition1 THEN
IF @condition2 THEN
OUTPUT("Nested")
ENDIF
ENDIF`;

            const expected = `    IF @condition1 THEN
        IF @condition2 THEN
            OUTPUT("Nested")
        ENDIF
    ENDIF`;

            const result = formatAMPscript(input, 4);
            assert.strictEqual(result, expected);
        });

        test('should format IF/ELSEIF/ELSE/ENDIF block', () => {
            const input = `IF @val == 1 THEN
SET @result = "one"
ELSEIF @val == 2 THEN
SET @result = "two"
ELSE
SET @result = "other"
ENDIF`;

            const expected = `    IF @val == 1 THEN
        SET @result = "one"
    ELSEIF @val == 2 THEN
        SET @result = "two"
    ELSE
        SET @result = "other"
    ENDIF`;

            const result = formatAMPscript(input, 4);
            assert.strictEqual(result, expected);
        });

        test('should format FOR/DO/NEXT loop', () => {
            const input = `VAR @i
FOR @i = 1 TO 10 DO
OUTPUT(@i)
NEXT @i`;

            const expected = `    VAR @i
    FOR @i = 1 TO 10 DO
        OUTPUT(@i)
    NEXT @i`;

            const result = formatAMPscript(input, 4);
            assert.strictEqual(result, expected);
        });

        test('should format TRY/CATCH/ENDTRY block', () => {
            const input = `TRY
SET @result = Lookup("DE", "Field", "ID", @id)
CATCH
SET @error = "Failed"
ENDTRY`;

            const expected = `    TRY
        SET @result = Lookup("DE", "Field", "ID", @id)
    CATCH
        SET @error = "Failed"
    ENDTRY`;

            const result = formatAMPscript(input, 4);
            assert.strictEqual(result, expected);
        });

        test('should remove leading and trailing blank lines', () => {
            const input = `

VAR @test


`;

            const expected = `    VAR @test`;

            const result = formatAMPscript(input, 4);
            assert.strictEqual(result, expected);
        });

        test('should preserve single blank lines between statements', () => {
            const input = `VAR @test

SET @test = "value"`;

            const expected = `    VAR @test

    SET @test = "value"`;

            const result = formatAMPscript(input, 4);
            assert.strictEqual(result, expected);
        });

        test('should handle custom indent size', () => {
            const input = `IF @test THEN
OUTPUT("Test")
ENDIF`;

            const expected = `  IF @test THEN
    OUTPUT("Test")
  ENDIF`;

            const result = formatAMPscript(input, 2);
            assert.strictEqual(result, expected);
        });

        test('should handle single-line statements', () => {
            const input = `VAR @a, @b, @c`;

            const expected = `    VAR @a, @b, @c`;

            const result = formatAMPscript(input, 4);
            assert.strictEqual(result, expected);
        });

        test('should handle empty input', () => {
            const input = ``;

            const expected = ``;

            const result = formatAMPscript(input, 4);
            assert.strictEqual(result, expected);
        });

        test('should maintain base indentation level of 1', () => {
            const input = `VAR @test`;

            const expected = `    VAR @test`;

            const result = formatAMPscript(input, 4);
            assert.strictEqual(result, expected);
        });
    });

    suite('formatJavaScript', () => {

        test('should format simple function with braces', () => {
            const input = `function test() {
var x = 1;
return x;
}`;

            const expected = `    function test() {
        var x = 1;
        return x;
    }`;

            const result = formatJavaScript(input, 4);
            assert.strictEqual(result, expected);
        });

        test('should format nested blocks', () => {
            const input = `if (true) {
if (false) {
console.log("nested");
}
}`;

            const expected = `    if (true) {
        if (false) {
            console.log("nested");
        }
    }`;

            const result = formatJavaScript(input, 4);
            assert.strictEqual(result, expected);
        });

        test('should handle multiple braces on same line', () => {
            const input = `var obj = { a: 1, b: 2 };`;

            const expected = `    var obj = { a: 1, b: 2 };`;

            const result = formatJavaScript(input, 4);
            assert.strictEqual(result, expected);
        });

        test('should format SSJS with Platform.Load', () => {
            const input = `Platform.Load("core", "1");
var de = DataExtension.Init("MyDE");
var data = de.Rows.Retrieve();`;

            const expected = `    Platform.Load("core", "1");
    var de = DataExtension.Init("MyDE");
    var data = de.Rows.Retrieve();`;

            const result = formatJavaScript(input, 4);
            assert.strictEqual(result, expected);
        });

        test('should remove leading and trailing blank lines', () => {
            const input = `

var test = 1;


`;

            const expected = `    var test = 1;`;

            const result = formatJavaScript(input, 4);
            assert.strictEqual(result, expected);
        });

        test('should preserve single blank lines', () => {
            const input = `var a = 1;

var b = 2;`;

            const expected = `    var a = 1;

    var b = 2;`;

            const result = formatJavaScript(input, 4);
            assert.strictEqual(result, expected);
        });

        test('should handle custom indent size', () => {
            const input = `function test() {
return 1;
}`;

            const expected = `  function test() {
    return 1;
  }`;

            const result = formatJavaScript(input, 2);
            assert.strictEqual(result, expected);
        });

        test('should handle empty input', () => {
            const input = ``;

            const expected = ``;

            const result = formatJavaScript(input, 4);
            assert.strictEqual(result, expected);
        });

        test('should start with indentLevel 0', () => {
            const input = `var test = 1;`;

            const expected = `    var test = 1;`;

            const result = formatJavaScript(input, 4);
            assert.strictEqual(result, expected);
        });
    });

    suite('Error Handling', () => {

        test('formatAMPscript should handle errors gracefully', () => {
            // This should not throw, even with potentially problematic input
            const input = null as any;
            assert.doesNotThrow(() => {
                formatAMPscript(input, 4);
            });
        });

        test('formatJavaScript should handle errors gracefully', () => {
            // This should not throw, even with potentially problematic input
            const input = null as any;
            assert.doesNotThrow(() => {
                formatJavaScript(input, 4);
            });
        });
    });
});
