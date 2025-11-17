# AMPscript Extension Tests

This directory contains unit and integration tests for the AMPscript VS Code extension.

## Test Structure

```
src/test/
├── runTest.ts              # Test runner that launches VS Code
├── suite/
│   ├── index.ts           # Mocha test suite loader
│   ├── formatter.test.ts  # Unit tests for formatting functions
│   └── extension.test.ts  # Integration tests for VS Code extension
└── README.md              # This file
```

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests in watch mode
```bash
npm run watch
# In another terminal:
npm test
```

### Run specific test file
The tests use Mocha with TDD interface. To run a specific test file, modify the glob pattern in `suite/index.ts`.

## Test Categories

### Unit Tests (`formatter.test.ts`)
Tests the formatting functions in isolation:
- `formatAMPscript()` - Tests AMPscript code formatting
- `formatJavaScript()` - Tests SSJS code formatting
- Error handling

### Integration Tests (`extension.test.ts`)
Tests the extension running in VS Code:
- Extension activation
- Language registration
- Document formatting providers
- Hover providers
- Completion providers

## Writing New Tests

Tests use the Mocha TDD interface with `suite()` and `test()` functions:

```typescript
import * as assert from 'assert';
import { formatAMPscript } from '../../formatter';

suite('My Test Suite', () => {
    test('should do something', () => {
        const result = formatAMPscript('VAR @test', 4);
        assert.strictEqual(result, '    VAR @test');
    });
});
```

## Dependencies

- `@vscode/test-electron` - Runs tests in VS Code environment
- `mocha` - Test framework
- `glob` - Test file discovery
- Type definitions for all of the above

## Notes

- Tests run in an actual VS Code instance
- First test run downloads VS Code (cached for subsequent runs)
- Tests are compiled to `dist/test/` directory
- The test runner expects compiled `.js` files, not `.ts` files
