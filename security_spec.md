# Security Specification — Góc đồng hành lớp 6A4

## 1. Data Invariants
1. All documents must use validated alphanumeric/hyphen/underscore IDs (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
2. `settings/banner` and `settings/visits` are singletons (`banner`, `visits`); collection listing on `settings` is disabled.
3. `student_accounts` documents cannot be listed (`allow list: if false;`), only fetched individually by normalized username ID, and store a 64-character SHA-256 `passwordHash` rather than plaintext passwords.
4. `activity_posts` and `library_resources` enforce strict enum values for `status` (`Chờ duyệt`, `Đã duyệt`, `Không duyệt`), `mediaKind`/`kind`, and size bounds on all text and media fields.
5. `media_chunks` enforces bounded chunk sizes (`<= 650,000` chars) and non-negative integer indices (`0 <= index <= 10`).
6. `records` enforces strict `type` (`Chia sẻ`, `Hỏi đáp`), `status` (`Chưa xử lý`, `Đã phản hồi`), and `createdAt == request.time` on creation.
7. `surveys` enforces strict string limits and `answers` map type with bounded keys (`<= 25`).
8. All timestamps are server-validated (`request.time`), and shadow fields are rejected via `keys().hasAll(...) && keys().hasOnly(...)` and `affectedKeys().hasOnly(...)`.
