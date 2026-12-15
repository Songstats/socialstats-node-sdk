# Changelog

All notable changes to this project are documented in this file.

## [0.3.0] - 2026-12-15

### Added

- Bundled TypeScript declarations for clients, errors, request parameters and responses. Identifier-based calls require at least one supported ID.

### Changed

- Validate retry counts and honor Retry-After on retryable responses.

### Fixed

- Route public post statistics through the source-specific API paths instead of nonexistent generic post endpoints.
- Retry only GET and HEAD requests; ambiguous write failures are surfaced after one attempt.

## [0.2.0] - 2026-09-08

### Added

- OAuth authorization lifecycle resource coverage
- Authorized creator and post resource methods
- Platform-specific creator ID and username selectors

## [0.1.0] - 2026-06-25

### Added

- Initial standalone Node.js SDK repo for Socialstats Enterprise API (`/enterprise/v1`)
- Resource coverage:
  - `info`
  - `creators`
  - `posts`
- Shared HTTP client with:
  - `apikey` header auth
  - JSON response decoding
  - retry/backoff on transport errors and retryable status codes
- Structured exception types for API and transport failures
- Route coverage audit doc mapping Rails routes to SDK methods
